import React from 'react'
import { formatPrice } from '@/lib/utils'

interface OrderItem {
  _id: string
  product: {
    _id: string
    name: string
    description: string
    price: number
    image?: string
  }
  quantity: number
  price: number
}

interface Order {
  _id: string
  orderNumber: string
  items: OrderItem[]
  totalAmount: number
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  shippingAddress: {
    firstName: string
    lastName: string
    address: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  paymentMethod: string
  createdAt: string
  updatedAt: string
}

interface InvoicePreviewProps {
  order: Order
  onClose: () => void
  onDownload: () => void
}

export default function InvoicePreview({ order, onClose, onDownload }: InvoicePreviewProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const subtotal = order.totalAmount || 0
  const taxRate = 0.08 // 8% tax
  const taxAmount = subtotal * taxRate
  const shipping = subtotal > 50 ? 0 : 9.99 // Free shipping over $50
  const grandTotal = subtotal + taxAmount + shipping

  const invoiceNumber = `INV-${order._id.toString().slice(-8).toUpperCase()}`

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 print:bg-white print:p-0">
      <div className="bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-white/20 print:bg-white print:shadow-none print:border-none print:rounded-none print:max-w-none print:max-h-none print:overflow-visible print:w-[210mm] print:h-[297mm] print:mx-auto">
        {/* Header with Logo */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 text-white p-8 rounded-t-2xl border-b border-white/20 print:bg-gradient-to-r print:from-gray-800 print:to-gray-900 print:text-black print:p-6 print:rounded-none">
          <div className="flex justify-between items-start print:block">
            <div className="flex items-center space-x-4 print:flex print:justify-center print:mb-4">
              <img
                src="/logo.svg"
                alt="Leo-Shop Logo"
                className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-xl p-2 border border-white/20 print:w-20 print:h-20 print:bg-white print:border print:border-gray-300 print:p-3"
              />
              <div className="print:text-center">
                <h1 className="text-3xl font-bold mb-2 print:text-4xl print:text-black">LEO-SHOP</h1>
                <p className="text-slate-300 mb-4 print:text-gray-600 print:text-lg">Premium Online Shopping Experience</p>
                <div className="text-sm text-slate-400 print:text-gray-500">
                  <p>www.leo-shop.com</p>
                  <p>support@leo-shop.com</p>
                </div>
              </div>
            </div>
            <div className="text-right print:text-center print:mt-6">
              <h2 className="text-2xl font-bold mb-4 print:text-3xl print:text-black">INVOICE</h2>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-sm border border-white/20 print:bg-gray-100 print:border print:border-gray-300 print:text-black print:rounded print:inline-block">
                <p className="print:mb-1"><span className="font-semibold">Invoice #:</span> {invoiceNumber}</p>
                <p className="print:mb-1"><span className="font-semibold">Order Date:</span> {formatDate(order.createdAt)}</p>
                <p className="print:mb-1"><span className="font-semibold">Due Date:</span> {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}</p>
                <p><span className="font-semibold">Status:</span> <span className="uppercase font-bold text-blue-400 print:text-blue-600">{order.status}</span></p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 print:p-6">
          {/* Billing & Shipping */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 print:gap-6">
            <div className="bg-slate-800/50 rounded-lg p-6 border border-white/20 print:bg-white print:border print:border-gray-300 print:rounded-none print:shadow-none">
              <h3 className="text-lg font-bold text-white mb-4 print:text-black print:text-xl print:mb-2">BILL TO:</h3>
              <div className="text-slate-300 print:text-gray-700">
                <p className="font-semibold text-white print:text-black print:text-lg">{order.shippingAddress.firstName} {order.shippingAddress.lastName}</p>
                <p className="print:text-base">{order.shippingAddress.address}</p>
                <p className="print:text-base">{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                <p className="print:text-base">{order.shippingAddress.country}</p>
              </div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-6 border border-white/20 print:bg-white print:border print:border-gray-300 print:rounded-none print:shadow-none">
              <h3 className="text-lg font-bold text-white mb-4 print:text-black print:text-xl print:mb-2">SHIP TO:</h3>
              <div className="text-slate-300 print:text-gray-700">
                <p className="font-semibold text-white print:text-black print:text-lg">{order.shippingAddress.firstName} {order.shippingAddress.lastName}</p>
                <p className="print:text-base">{order.shippingAddress.address}</p>
                <p className="print:text-base">{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                <p className="print:text-base">{order.shippingAddress.country}</p>
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="mb-8 print:mb-6">
            <h3 className="text-lg font-bold text-white mb-4 print:text-black print:text-xl print:mb-3">ORDER ITEMS</h3>
            <div className="overflow-x-auto bg-slate-800/50 rounded-lg border border-white/20 print:bg-white print:border print:border-gray-300 print:rounded-none">
              <table className="w-full border-collapse print:text-sm">
                <thead>
                  <tr className="bg-slate-700/50 print:bg-gray-100">
                    <th className="border border-white/20 px-4 py-3 text-left font-semibold text-white print:text-black print:border-gray-300 print:px-3 print:py-2">Description</th>
                    <th className="border border-white/20 px-4 py-3 text-center font-semibold text-white print:text-black print:border-gray-300 print:px-3 print:py-2">Qty</th>
                    <th className="border border-white/20 px-4 py-3 text-right font-semibold text-white print:text-black print:border-gray-300 print:px-3 print:py-2">Unit Price</th>
                    <th className="border border-white/20 px-4 py-3 text-right font-semibold text-white print:text-black print:border-gray-300 print:px-3 print:py-2">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item, index) => (
                    <tr key={item._id} className={index % 2 === 0 ? 'bg-slate-800/30' : 'bg-slate-700/30'}>
                      <td className="border border-white/20 px-4 py-3 print:border-gray-300 print:px-3 print:py-2 print:bg-white">
                        <div className="flex items-center space-x-3 print:space-x-2">
                          <img
                            src={item.product.image || `https://images.unsplash.com/photo-${1500000000000 + Math.random()}?w=60&h=60&fit=crop`}
                            alt={item.product.name}
                            className="w-12 h-12 object-cover rounded-lg border border-white/20 print:w-10 print:h-10 print:border-gray-300"
                          />
                          <div>
                            <p className="font-medium text-white print:text-black print:text-sm">{item.product.name}</p>
                            <p className="text-sm text-slate-400 print:text-gray-600 print:text-xs">{item.product.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="border border-white/20 px-4 py-3 text-center text-white print:border-gray-300 print:px-3 print:py-2 print:text-black print:bg-white">{item.quantity}</td>
                      <td className="border border-white/20 px-4 py-3 text-right text-white print:border-gray-300 print:px-3 print:py-2 print:text-black print:bg-white">{formatPrice(item.price)}</td>
                      <td className="border border-white/20 px-4 py-3 text-right font-semibold text-white print:border-gray-300 print:px-3 print:py-2 print:text-black print:bg-white">{formatPrice(item.price * item.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Order Summary */}
          <div className="flex justify-end mb-8 print:mb-6">
            <div className="bg-slate-800/50 rounded-lg p-6 w-80 border border-white/20 print:bg-white print:border print:border-gray-300 print:rounded-none print:shadow-none print:w-72">
              <h4 className="text-lg font-bold text-white mb-4 print:text-black print:text-xl print:mb-3">Order Summary</h4>
              <div className="space-y-3 print:space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400 print:text-gray-600">Subtotal:</span>
                  <span className="font-semibold text-white print:text-black">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 print:text-gray-600">Tax (8%):</span>
                  <span className="font-semibold text-white print:text-black">{formatPrice(taxAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 print:text-gray-600">Shipping:</span>
                  <span className="font-semibold text-white print:text-black">{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
                </div>
                <hr className="border-white/20 print:border-gray-300" />
                <div className="flex justify-between text-lg font-bold text-blue-400 print:text-blue-600 print:text-xl">
                  <span>Total:</span>
                  <span>{formatPrice(grandTotal)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="mb-8 print:mb-6">
            <h3 className="text-lg font-bold text-white mb-4 print:text-black print:text-xl print:mb-3">PAYMENT INFORMATION</h3>
            <div className="bg-slate-800/50 rounded-lg p-4 border border-white/20 print:bg-white print:border print:border-gray-300 print:rounded-none print:shadow-none">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:gap-3">
                <div>
                  <p className="text-sm text-slate-400 print:text-gray-600">Payment Method</p>
                  <p className="font-semibold text-white print:text-black">{order.paymentMethod || 'Credit Card'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-400 print:text-gray-600">Payment Status</p>
                  <p className="font-semibold text-green-400 print:text-green-600">Paid</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm text-slate-400 print:text-gray-600">Payment Terms</p>
                  <p className="font-semibold text-white print:text-black">Due within 30 days</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-white/20 pt-6 print:border-gray-300 print:pt-4">
            <div className="flex flex-col md:flex-row justify-between items-center print:block print:text-center">
              <div className="text-center md:text-left mb-4 md:mb-0 print:mb-3">
                <p className="text-slate-300 mb-2 print:text-gray-700 print:text-lg print:font-semibold">Thank you for your business!</p>
                <p className="text-sm text-slate-500 print:text-gray-600">Questions? Contact us at support@leo-shop.com</p>
              </div>
              <div className="text-center md:text-right print:mt-2">
                <p className="text-sm text-slate-500 print:text-gray-600">Generated on {new Date().toLocaleString()}</p>
                <p className="text-sm text-slate-500 print:text-gray-600">Invoice generated electronically</p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="bg-slate-800/50 px-8 py-4 rounded-b-2xl border-t border-white/20 flex justify-end space-x-4 print:hidden">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors border border-white/20"
          >
            Close
          </button>
          <button
            onClick={onDownload}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 border border-blue-500/50"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Download PDF</span>
          </button>
        </div>
      </div>
    </div>
  )
}