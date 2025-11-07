'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { User, Mail, Lock, MapPin, Phone, Calendar, Edit, Save, X, Camera } from '@/components/ui/icons'
import { toast } from 'react-hot-toast'
import { SparkButton } from '@/components/ui/react-bits'
import FadeContent from '@/components/ui/fade-content'
import { useAuthStore } from '@/store/useAuthStore'
import { authAPI } from '@/lib/api'

interface ProfileFormData {
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  zipCode: string
  country: string
}

interface PasswordFormData {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export default function ProfilePage() {
  const [profileData, setProfileData] = useState<ProfileFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: ''
  })
  const [passwordData, setPasswordData] = useState<PasswordFormData>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({})
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({})
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  
  const router = useRouter()
  const { user, isAuthenticated, updateUser } = useAuthStore()

  // Debug auth store state
  console.log('Profile page - auth store state:', { user, isAuthenticated });
  console.log('Profile page - user from auth store:', user);
  console.log('Profile page - user.profileImage from auth store:', user?.profileImage);

  // Fetch user profile data
  const fetchUserProfile = async () => {
    try {
      const response = await authAPI.getProfile()
      if (response.data) {
        console.log('Fetched user profile:', response.data);
        console.log('Fetched profileImage:', response.data.profileImage);
        updateUser(response.data)
      }
    } catch (error) {
      console.error('Failed to fetch user profile:', error)
      toast.error('Failed to load profile data')
    }
  }

  useEffect(() => {
    // Check both authentication state and localStorage token
    const token = localStorage.getItem('token')
    const hasValidAuth = isAuthenticated || token

    if (!hasValidAuth) {
      router.push('/login')
      return
    }

    // Fetch fresh user data when component mounts
    if (hasValidAuth) {
      fetchUserProfile()
    }
  }, [isAuthenticated, router])

  useEffect(() => {
    if (user) {
      console.log('User data in profile page:', user);
      console.log('User profileImage:', user.profileImage);

      setProfileData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        state: user.state || '',
        zipCode: user.zipCode || '',
        country: user.country || ''
      })

      if (user.profileImage) {
        console.log('Setting profile image:', user.profileImage);
        const raw = user.profileImage
        let normalized = raw
        // If it's a relative upload path, prefix with public server URL
        if (raw.startsWith('/')) {
          const base = process.env.NEXT_PUBLIC_PUBLIC_SERVER_URL || ''
          normalized = `${base}${raw}`
        }
        // If it's a Google profile URL without explicit size, add a stable size param
        if (normalized.includes('lh3.googleusercontent.com/a/') && !/=s\d+-c/.test(normalized)) {
          const googleId = user.googleId
          if (googleId) {
            normalized = `https://lh3.googleusercontent.com/a/${googleId}=s96-c`
          }
        }
        setProfileImage(normalized)
      } else {
        console.log('No profile image found in user data');
      }
    }
  }, [user])

  const validateProfileForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!profileData.firstName.trim()) {
      newErrors.firstName = 'First name is required'
    }
    
    if (!profileData.lastName.trim()) {
      newErrors.lastName = 'Last name is required'
    }
    
    if (!profileData.email) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(profileData.email)) {
      newErrors.email = 'Email is invalid'
    }
    
    setProfileErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validatePasswordForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!passwordData.currentPassword) {
      newErrors.currentPassword = 'Current password is required'
    }
    
    if (!passwordData.newPassword) {
      newErrors.newPassword = 'New password is required'
    } else if (passwordData.newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters'
    }
    
    if (!passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your new password'
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }
    
    setPasswordErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateProfileForm()) {
      return
    }

    setLoading(true)

    try {
      const updateData = {
        ...profileData,
        name: `${profileData.firstName} ${profileData.lastName}`.trim(),
        profileImage: profileImage || undefined
      }

      const response = await authAPI.updateProfile(updateData)

      if (response.data.user) {
        updateUser(response.data.user)
        setIsEditingProfile(false)
        toast.success('Profile updated successfully!')
      } else {
        toast.error(response.data.message || 'Failed to update profile')
      }
    } catch (error: unknown) {
      console.error('Profile update error:', error)
      toast.error('Failed to update profile. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validatePasswordForm()) {
      return
    }

    setLoading(true)
    
    try {
      // Mock API call - in real app, this would call the actual API
      const response = await authAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      })
      
      if (response.data.success) {
        setIsChangingPassword(false)
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        })
        toast.success('Password changed successfully!')
      } else {
        toast.error(response.data.message || 'Failed to change password')
      }
    } catch (error: unknown) {
      console.error('Password change error:', error)
      toast.error('Failed to change password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, formType: 'profile' | 'password') => {
    const { name, value } = e.target
    
    if (formType === 'profile') {
      setProfileData(prev => ({ ...prev, [name]: value }))
      if (profileErrors[name]) {
        setProfileErrors(prev => ({ ...prev, [name]: '' }))
      }
    } else {
      setPasswordData(prev => ({ ...prev, [name]: value }))
      if (passwordErrors[name]) {
        setPasswordErrors(prev => ({ ...prev, [name]: '' }))
      }
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB')
      return
    }

    // Show loading state
    setUploadingImage(true)
    const loadingToast = toast.loading('Uploading image...')

    const reader = new FileReader()

    reader.onload = async (event) => {
      const imageDataUrl = event.target?.result as string

      // Update local state immediately for preview
      setProfileImage(imageDataUrl)

      try {
        // Update profile with the new image
        const response = await authAPI.updateProfile({ profileImage: imageDataUrl })

        // Check if the response is successful
        if (response.data && response.data.user) {
          // Update the user in the store with the fresh data
          updateUser(response.data.user)
          setUploadingImage(false)
          toast.dismiss(loadingToast)
          toast.success('Profile image updated successfully!')
        } else {
          // Revert the local state if update failed
          setProfileImage(user?.profileImage || null)
          setUploadingImage(false)
          toast.dismiss(loadingToast)
          toast.error(response.data?.message || 'Failed to update profile image')
        }
      } catch (error) {
        console.error('Failed to update profile image:', error)
        // Revert the local state if update failed
        setProfileImage(user?.profileImage || null)
        setUploadingImage(false)
        toast.dismiss(loadingToast)
        toast.error('Failed to update profile image. Please try again.')
      }
    }

    reader.onerror = () => {
      setUploadingImage(false)
      toast.dismiss(loadingToast)
      toast.error('Failed to read image file')
    }

    reader.readAsDataURL(file)
  }

  const cancelProfileEdit = () => {
    if (user) {
      setProfileData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        state: user.state || '',
        zipCode: user.zipCode || '',
        country: user.country || ''
      })
    }
    setProfileErrors({})
    setIsEditingProfile(false)
  }

  const cancelPasswordChange = () => {
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    })
    setPasswordErrors({})
    setIsChangingPassword(false)
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <FadeContent duration={800} delay={200} className="w-full">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">My Profile</h1>
          <p className="text-xl text-slate-300">
            Manage your account settings and personal information
          </p>
        </div>
      </FadeContent>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Overview */}
        <div className="lg:col-span-1">
          <FadeContent duration={800} delay={400} className="w-full">
            <Card className="bg-white/5 backdrop-blur-md border-white/10">
              <CardHeader className="text-center">
                <div className="relative mx-auto mb-4">
                  <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 mx-auto relative">
                    {profileImage ? (
                      <img
                        src={profileImage}
                        alt="Profile"
                        className="w-full h-full object-cover transition-opacity duration-300"
                        onError={(e) => {
                          console.log('Profile image failed to load:', profileImage);
                          const img = e.target as HTMLImageElement;

                          // If it's a Google profile picture, try alternatives
                          if (profileImage.includes('lh3.googleusercontent.com/a/')) {
                            const googleId = user?.googleId;
                            if (googleId && !profileImage.includes('=s96-c')) {
                              img.src = `https://lh3.googleusercontent.com/a/${googleId}=s96-c`;
                            } else if (googleId && !profileImage.includes('default-user')) {
                              img.src = `https://lh3.googleusercontent.com/a/default-user=s96-c`;
                            } else {
                              // Show fallback avatar
                              setProfileImage(null);
                            }
                          } else {
                            // For uploaded images, just show fallback
                            setProfileImage(null);
                          }
                        }}
                        onLoad={() => {
                          // Image loaded successfully
                          console.log('Profile image loaded successfully');
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <User className="h-16 w-16 text-white" />
                      </div>
                    )}

                    {/* Loading overlay when image is being uploaded */}
                    {uploadingImage && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-full">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                      </div>
                    )}
                  </div>
                  <label className="absolute bottom-0 right-0 bg-blue-600 p-2 rounded-full cursor-pointer hover:bg-blue-700 transition-colors">
                    <Camera className="h-4 w-4 text-white" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                </div>
                <CardTitle className="text-2xl font-bold text-white">
                  {user?.firstName} {user?.lastName}
                </CardTitle>
                <CardDescription className="text-slate-300">
                  {user?.email}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="text-center">
                  <p className="text-sm text-slate-400">Member since</p>
                  <p className="text-white font-medium">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 text-slate-300">
                    <Mail className="h-4 w-4" />
                    <span className="text-sm">{user?.email}</span>
                  </div>
                  {user?.phone && (
                    <div className="flex items-center space-x-3 text-slate-300">
                      <Phone className="h-4 w-4" />
                      <span className="text-sm">{user.phone}</span>
                    </div>
                  )}
                  {user?.address && (
                    <div className="flex items-center space-x-3 text-slate-300">
                      <MapPin className="h-4 w-4" />
                      <span className="text-sm">{user.address}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </FadeContent>
        </div>

        {/* Profile Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information */}
          <FadeContent duration={800} delay={500} className="w-full">
            <Card className="bg-white/5 backdrop-blur-md border-white/10">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl font-bold text-white">Personal Information</CardTitle>
                    <CardDescription className="text-slate-300">
                      Update your personal details and contact information
                    </CardDescription>
                  </div>
                  {!isEditingProfile ? (
                    <Button
                      onClick={() => setIsEditingProfile(true)}
                      variant="outline"
                      size="sm"
                      className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                  ) : (
                    <div className="flex space-x-2">
                      <Button
                        onClick={cancelProfileEdit}
                        variant="outline"
                        size="sm"
                        className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                      >
                        <X className="mr-2 h-4 w-4" />
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              
              <CardContent>
                <form onSubmit={handleProfileSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        First Name
                      </label>
                      <Input
                        name="firstName"
                        value={profileData.firstName}
                        onChange={(e) => handleInputChange(e, 'profile')}
                        disabled={!isEditingProfile}
                        className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 disabled:opacity-50"
                      />
                      {profileErrors.firstName && (
                        <p className="mt-1 text-sm text-red-400">{profileErrors.firstName}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Last Name
                      </label>
                      <Input
                        name="lastName"
                        value={profileData.lastName}
                        onChange={(e) => handleInputChange(e, 'profile')}
                        disabled={!isEditingProfile}
                        className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 disabled:opacity-50"
                      />
                      {profileErrors.lastName && (
                        <p className="mt-1 text-sm text-red-400">{profileErrors.lastName}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Email Address
                    </label>
                    <Input
                      name="email"
                      type="email"
                      value={profileData.email}
                      onChange={(e) => handleInputChange(e, 'profile')}
                      disabled={!isEditingProfile}
                      className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 disabled:opacity-50"
                    />
                    {profileErrors.email && (
                      <p className="mt-1 text-sm text-red-400">{profileErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Phone Number
                    </label>
                    <Input
                      name="phone"
                      value={profileData.phone}
                      onChange={(e) => handleInputChange(e, 'profile')}
                      disabled={!isEditingProfile}
                      className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 disabled:opacity-50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Address
                    </label>
                    <Input
                      name="address"
                      value={profileData.address}
                      onChange={(e) => handleInputChange(e, 'profile')}
                      disabled={!isEditingProfile}
                      className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 disabled:opacity-50"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        City
                      </label>
                      <Input
                        name="city"
                        value={profileData.city}
                        onChange={(e) => handleInputChange(e, 'profile')}
                        disabled={!isEditingProfile}
                        className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        State
                      </label>
                      <Input
                        name="state"
                        value={profileData.state}
                        onChange={(e) => handleInputChange(e, 'profile')}
                        disabled={!isEditingProfile}
                        className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        ZIP Code
                      </label>
                      <Input
                        name="zipCode"
                        value={profileData.zipCode}
                        onChange={(e) => handleInputChange(e, 'profile')}
                        disabled={!isEditingProfile}
                        className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 disabled:opacity-50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Country
                    </label>
                    <Input
                      name="country"
                      value={profileData.country}
                      onChange={(e) => handleInputChange(e, 'profile')}
                      disabled={!isEditingProfile}
                      className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 disabled:opacity-50"
                    />
                  </div>

                  {isEditingProfile && (
                    <div className="flex justify-end space-x-3">
                      <Button
                        type="submit"
                        disabled={loading}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        {loading ? 'Saving...' : 'Save Changes'}
                      </Button>
                    </div>
                  )}
                </form>
              </CardContent>
            </Card>
          </FadeContent>

          {/* Change Password */}
          <FadeContent duration={800} delay={600} className="w-full">
            <Card className="bg-white/5 backdrop-blur-md border-white/10">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl font-bold text-white">Change Password</CardTitle>
                    <CardDescription className="text-slate-300">
                      Update your password to keep your account secure
                    </CardDescription>
                  </div>
                  {!isChangingPassword ? (
                    <Button
                      onClick={() => setIsChangingPassword(true)}
                      variant="outline"
                      size="sm"
                      className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                    >
                      <Lock className="mr-2 h-4 w-4" />
                      Change
                    </Button>
                  ) : (
                    <div className="flex space-x-2">
                      <Button
                        onClick={cancelPasswordChange}
                        variant="outline"
                        size="sm"
                        className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                      >
                        <X className="mr-2 h-4 w-4" />
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              
              <CardContent>
                <form onSubmit={handlePasswordSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Current Password
                    </label>
                    <Input
                      name="currentPassword"
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) => handleInputChange(e, 'password')}
                      disabled={!isChangingPassword}
                      className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 disabled:opacity-50"
                    />
                    {passwordErrors.currentPassword && (
                      <p className="mt-1 text-sm text-red-400">{passwordErrors.currentPassword}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      New Password
                    </label>
                    <Input
                      name="newPassword"
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) => handleInputChange(e, 'password')}
                      disabled={!isChangingPassword}
                      className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 disabled:opacity-50"
                    />
                    {passwordErrors.newPassword && (
                      <p className="mt-1 text-sm text-red-400">{passwordErrors.newPassword}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Confirm New Password
                    </label>
                    <Input
                      name="confirmPassword"
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => handleInputChange(e, 'password')}
                      disabled={!isChangingPassword}
                      className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 disabled:opacity-50"
                    />
                    {passwordErrors.confirmPassword && (
                      <p className="mt-1 text-sm text-red-400">{passwordErrors.confirmPassword}</p>
                    )}
                  </div>

                  {isChangingPassword && (
                    <div className="flex justify-end space-x-3">
                      <Button
                        type="submit"
                        disabled={loading}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        {loading ? 'Updating...' : 'Update Password'}
                      </Button>
                    </div>
                  )}
                </form>
              </CardContent>
            </Card>
          </FadeContent>
        </div>
      </div>
    </div>
  )
}
