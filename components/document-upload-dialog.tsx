"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, FileText, AlertCircle, CheckCircle2, X } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

type DocumentType = "AADHAAR" | "PAN" | "PASSPORT" | "VOTER_ID" | "DRIVING_LICENSE"

type DocumentUploadDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onUploadComplete: (data: {
    documentType: DocumentType
    base64FrontImage: string
    base64BackImage: string
  }) => void
  customerDetails: {
    fullName: string
    mobileNumber: string
    dateOfBirth: string
    gender: string
  }
}

export function DocumentUploadDialog({ 
  open, 
  onOpenChange, 
  onUploadComplete,
  customerDetails 
}: DocumentUploadDialogProps) {
  const [documentType, setDocumentType] = useState<DocumentType>("AADHAAR")
  const [frontImage, setFrontImage] = useState<File | null>(null)
  const [backImage, setBackImage] = useState<File | null>(null)
  const [frontPreview, setFrontPreview] = useState<string>("")
  const [backPreview, setBackPreview] = useState<string>("")
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string>("")

  const DOCUMENT_TYPES: { value: DocumentType; label: string }[] = [
    { value: "AADHAAR", label: "Aadhaar Card" },
    { value: "PAN", label: "PAN Card" },
    { value: "PASSPORT", label: "Passport" },
    { value: "VOTER_ID", label: "Voter ID" },
    { value: "DRIVING_LICENSE", label: "Driving License" },
  ]

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => {
        const base64 = reader.result as string
        // Remove data:image/...;base64, prefix
        const base64Data = base64.split(',')[1]
        resolve(base64Data)
      }
      reader.onerror = (error) => reject(error)
    })
  }

  const handleFileSelect = (
    e: React.ChangeEvent<HTMLInputElement>,
    side: 'front' | 'back'
  ) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (JPEG, PNG, etc.)')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB')
      return
    }

    setError('')

    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      if (side === 'front') {
        setFrontImage(file)
        setFrontPreview(reader.result as string)
      } else {
        setBackImage(file)
        setBackPreview(reader.result as string)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleUpload = async () => {
    if (!frontImage || !backImage) {
      setError('Please upload both front and back images')
      return
    }

    if (!customerDetails.fullName || !customerDetails.mobileNumber || !customerDetails.dateOfBirth || !customerDetails.gender) {
      setError('Customer details are incomplete')
      return
    }

    setUploading(true)
    setError('')

    try {
      // Convert images to base64
      const base64Front = await convertToBase64(frontImage)
      const base64Back = await convertToBase64(backImage)

      // Pass data to parent component
      onUploadComplete({
        documentType,
        base64FrontImage: base64Front,
        base64BackImage: base64Back,
      })

      // Reset state
      setFrontImage(null)
      setBackImage(null)
      setFrontPreview("")
      setBackPreview("")
      setDocumentType("AADHAAR")
    } catch (err: any) {
      setError(err.message || 'Failed to process images. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const clearImage = (side: 'front' | 'back') => {
    if (side === 'front') {
      setFrontImage(null)
      setFrontPreview("")
    } else {
      setBackImage(null)
      setBackPreview("")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-red-500">
              <FileText className="size-5 text-white" />
            </div>
            <div>
              <DialogTitle className="text-xl">Document Verification Required</DialogTitle>
              <DialogDescription className="text-sm mt-1">
                Upload your identity document for CKYC verification
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Alert */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs">
              CKYC verification failed. Please upload a clear photo of your identity document (front and back).
            </AlertDescription>
          </Alert>

          {/* Document Type Selector */}
          <div>
            <Label htmlFor="documentType" className="text-sm font-medium mb-2 block">
              Document Type <span className="text-red-500">*</span>
            </Label>
            <Select value={documentType} onValueChange={(value) => setDocumentType(value as DocumentType)}>
              <SelectTrigger>
                <SelectValue placeholder="Select document type" />
              </SelectTrigger>
              <SelectContent>
                {DOCUMENT_TYPES.map((doc) => (
                  <SelectItem key={doc.value} value={doc.value}>
                    {doc.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Front Image Upload */}
          <div>
            <Label className="text-sm font-medium mb-2 block">
              Front Image <span className="text-red-500">*</span>
            </Label>
            {frontPreview ? (
              <div className="relative rounded-lg border-2 border-dashed border-green-500 bg-green-50 dark:bg-green-950/20 p-2">
                <img 
                  src={frontPreview} 
                  alt="Front preview" 
                  className="w-full h-32 object-contain rounded"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-1 right-1 h-6 w-6 p-0 bg-white dark:bg-gray-800 rounded-full"
                  onClick={() => clearImage('front')}
                >
                  <X className="size-4" />
                </Button>
                <div className="absolute bottom-2 left-2 flex items-center gap-1 text-xs text-green-600 dark:text-green-400 bg-white dark:bg-gray-800 px-2 py-1 rounded">
                  <CheckCircle2 className="size-3" />
                  Uploaded
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <Upload className="size-8 text-gray-400 mb-2" />
                <p className="text-sm text-gray-500">Click to upload front image</p>
                <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB</p>
                <input 
                  type="file" 
                  className="hidden" 
                  accept="image/*"
                  onChange={(e) => handleFileSelect(e, 'front')}
                />
              </label>
            )}
          </div>

          {/* Back Image Upload */}
          <div>
            <Label className="text-sm font-medium mb-2 block">
              Back Image <span className="text-red-500">*</span>
            </Label>
            {backPreview ? (
              <div className="relative rounded-lg border-2 border-dashed border-green-500 bg-green-50 dark:bg-green-950/20 p-2">
                <img 
                  src={backPreview} 
                  alt="Back preview" 
                  className="w-full h-32 object-contain rounded"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-1 right-1 h-6 w-6 p-0 bg-white dark:bg-gray-800 rounded-full"
                  onClick={() => clearImage('back')}
                >
                  <X className="size-4" />
                </Button>
                <div className="absolute bottom-2 left-2 flex items-center gap-1 text-xs text-green-600 dark:text-green-400 bg-white dark:bg-gray-800 px-2 py-1 rounded">
                  <CheckCircle2 className="size-3" />
                  Uploaded
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <Upload className="size-8 text-gray-400 mb-2" />
                <p className="text-sm text-gray-500">Click to upload back image</p>
                <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB</p>
                <input 
                  type="file" 
                  className="hidden" 
                  accept="image/*"
                  onChange={(e) => handleFileSelect(e, 'back')}
                />
              </label>
            )}
          </div>

          {/* Error Display */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">{error}</AlertDescription>
            </Alert>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={uploading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={uploading || !frontImage || !backImage}
              className="flex-1"
            >
              {uploading ? (
                <>
                  <span className="inline-block animate-spin mr-2">⏳</span>
                  Verifying...
                </>
              ) : (
                <>
                  <Upload className="size-4 mr-2" />
                  Upload & Verify
                </>
              )}
            </Button>
          </div>

          {/* Info */}
          <p className="text-xs text-muted-foreground text-center">
            Your documents are securely encrypted and used only for verification purposes.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}

