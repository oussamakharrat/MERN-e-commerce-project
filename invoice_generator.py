import json
import uuid
from datetime import datetime, timedelta
import re
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter

class InvoiceGenerator:
    def __init__(self, customer_info, items, tax_rate=0.0, discount=0.0, payment_terms="Net 30", currency="USD"):
        self.customer_info = customer_info
        self.items = items
        self.tax_rate = tax_rate
        self.discount = discount
        self.payment_terms = payment_terms
        self.currency = currency
        self.invoice_number = self.generate_invoice_number()
        self.date = datetime.now()
        self.due_date = self.calculate_due_date()
        self.validate_inputs()

    def validate_inputs(self):
        if not isinstance(self.customer_info, dict) or not self.customer_info.get('name'):
            raise ValueError("Invalid customer information: must be a dict with at least 'name' key.")
        if not isinstance(self.items, list) or not self.items:
            raise ValueError("Items must be a non-empty list.")
        for item in self.items:
            if not isinstance(item, dict) or 'name' not in item or 'quantity' not in item or 'price' not in item:
                raise ValueError("Each item must be a dict with 'name', 'quantity', and 'price' keys.")
            if item['quantity'] <= 0:
                raise ValueError(f"Quantity for item '{item['name']}' must be greater than 0.")
            if item['price'] < 0:
                raise ValueError(f"Price for item '{item['name']}' must be non-negative.")
        if self.tax_rate < 0 or self.tax_rate > 1:
            raise ValueError("Tax rate must be between 0 and 1.")
        if isinstance(self.discount, (int, float)) and self.discount < 0:
            raise ValueError("Discount must be non-negative.")
        elif isinstance(self.discount, dict):
            if 'type' not in self.discount or 'value' not in self.discount:
                raise ValueError("Discount dict must have 'type' and 'value' keys.")
            if self.discount['type'] not in ['percentage', 'fixed']:
                raise ValueError("Discount type must be 'percentage' or 'fixed'.")
            if self.discount['value'] < 0:
                raise ValueError("Discount value must be non-negative.")

    def calculate_subtotal(self):
        return sum(item['quantity'] * item['price'] for item in self.items)

    def calculate_tax_amount(self, subtotal):
        return subtotal * self.tax_rate

    def calculate_discount_amount(self, subtotal):
        if isinstance(self.discount, (int, float)):
            return self.discount
        elif isinstance(self.discount, dict):
            if self.discount['type'] == 'percentage':
                return subtotal * (self.discount['value'] / 100)
            elif self.discount['type'] == 'fixed':
                return self.discount['value']
        return 0.0

    def calculate_grand_total(self, subtotal, tax_amount, discount_amount):
        return subtotal + tax_amount - discount_amount

    def generate_invoice_number(self):
        return str(uuid.uuid4())[:8].upper()  # Short unique ID

    def calculate_due_date(self):
        # Parse payment_terms, e.g., "Net 30" -> 30 days
        match = re.search(r'(\d+)', self.payment_terms)
        days = int(match.group(1)) if match else 30
        return self.date + timedelta(days=days)

    def generate_invoice(self):
        subtotal = self.calculate_subtotal()
        tax_amount = self.calculate_tax_amount(subtotal)
        discount_amount = self.calculate_discount_amount(subtotal)
        grand_total = self.calculate_grand_total(subtotal, tax_amount, discount_amount)

        invoice = {
            "invoice_number": self.invoice_number,
            "date": self.date.isoformat(),
            "due_date": self.due_date.isoformat(),
            "customer": self.customer_info,
            "items": self.items,
            "currency": self.currency,
            "subtotal": round(subtotal, 2),
            "tax_rate": self.tax_rate,
            "tax_amount": round(tax_amount, 2),
            "discount": self.discount,
            "discount_amount": round(discount_amount, 2),
            "grand_total": round(grand_total, 2),
            "payment_terms": self.payment_terms
        }
        return invoice

    def to_json(self):
        return json.dumps(self.generate_invoice(), indent=4)

    def to_pdf(self, filename="invoice.pdf"):
        c = canvas.Canvas(filename, pagesize=letter)
        width, height = letter

        y = height - 50  # Start from top

        c.setFont("Helvetica-Bold", 16)
        c.drawString(50, y, "Invoice")
        y -= 30

        c.setFont("Helvetica", 12)
        c.drawString(50, y, f"Invoice Number: {self.invoice_number}")
        y -= 20
        c.drawString(50, y, f"Date: {self.date.strftime('%Y-%m-%d')}")
        y -= 20
        c.drawString(50, y, f"Due Date: {self.due_date.strftime('%Y-%m-%d')}")
        y -= 30

        c.setFont("Helvetica-Bold", 12)
        c.drawString(50, y, "Customer Information:")
        y -= 20
        c.setFont("Helvetica", 12)
        for key, value in self.customer_info.items():
            c.drawString(50, y, f"{key.capitalize()}: {value}")
            y -= 15

        y -= 20
        c.setFont("Helvetica-Bold", 12)
        c.drawString(50, y, "Items:")
        y -= 20
        c.setFont("Helvetica", 12)
        for item in self.items:
            c.drawString(50, y, f"{item['name']} - Qty: {item['quantity']} - Price: {self.currency} {item['price']:.2f} - Total: {self.currency} {item['quantity'] * item['price']:.2f}")
            y -= 15

        y -= 20
        c.setFont("Helvetica-Bold", 12)
        c.drawString(50, y, f"Subtotal: {self.currency} {self.calculate_subtotal():.2f}")
        y -= 15
        c.drawString(50, y, f"Tax ({self.tax_rate*100}%): {self.currency} {self.calculate_tax_amount(self.calculate_subtotal()):.2f}")
        y -= 15
        discount_desc = f"Discount: {self.currency} {self.calculate_discount_amount(self.calculate_subtotal()):.2f}"
        if isinstance(self.discount, dict):
            discount_desc += f" ({self.discount['value']}% off)" if self.discount['type'] == 'percentage' else f" (fixed)"
        c.drawString(50, y, discount_desc)
        y -= 15
        c.drawString(50, y, f"Grand Total: {self.currency} {self.calculate_grand_total(self.calculate_subtotal(), self.calculate_tax_amount(self.calculate_subtotal()), self.calculate_discount_amount(self.calculate_subtotal())):.2f}")
        y -= 20
        c.drawString(50, y, f"Payment Terms: {self.payment_terms}")

        c.save()

# Example usage
if __name__ == "__main__":
    customer = {
        "name": "John Doe",
        "address": "123 Main St, Anytown, USA",
        "email": "john@example.com"
    }

    items = [
        {"name": "Product A", "quantity": 2, "price": 10.00},
        {"name": "Product B", "quantity": 1, "price": 20.00}
    ]

    # Discount as percentage
    discount = {"type": "percentage", "value": 10.0}  # 10% off

    invoice_gen = InvoiceGenerator(customer, items, tax_rate=0.08, discount=discount, payment_terms="Net 30", currency="USD")
    print(invoice_gen.to_json())
    invoice_gen.to_pdf("sample_invoice.pdf")
    print("PDF generated: sample_invoice.pdf")