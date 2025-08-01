const cloudinary = require('cloudinary').v2;
const sharp = require('sharp');
const imageHash = require('image-hash');
const axios = require('axios');
const OfferSubmission = require('../models/OfferSubmission');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Upload image to Cloudinary
const uploadImage = async (file) => {
  try {
    // Optimize image with Sharp
    const optimizedBuffer = await sharp(file.buffer)
      .resize(1024, 1024, { 
        fit: 'inside', 
        withoutEnlargement: true 
      })
      .jpeg({ quality: 85 })
      .toBuffer();

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { 
          resource_type: 'image',
          folder: 'offerspy',
          format: 'jpg'
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(optimizedBuffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      metadata: {
        width: result.width,
        height: result.height,
        format: result.format,
        size: result.bytes
      }
    };
  } catch (error) {
    console.error('Image upload error:', error);
    throw new Error('Failed to upload image');
  }
};

// AI Verification Pipeline
const verifyOffer = async (offerId) => {
  try {
    const offer = await OfferSubmission.findById(offerId);
    if (!offer) return;

    console.log(`🔍 Starting verification for offer ${offerId}`);

    // Step 1: Image Quality Check
    const qualityScore = await checkImageQuality(offer.image.url);
    
    // Step 2: Duplicate Detection
    const isDuplicate = await checkDuplicate(offer.image.url, offerId);
    
    // Step 3: OCR Text Extraction
    const ocrResult = await extractTextFromImage(offer.image.url);
    
    // Step 4: Location Verification
    const locationVerified = await verifyLocation(offer.location, offer.storeName);
    
    // Step 5: Calculate AI Confidence
    const aiConfidence = calculateConfidence({
      qualityScore,
      isDuplicate,
      ocrResult,
      locationVerified
    });

    // Update offer with verification results
    offer.verification = {
      ...offer.verification,
      imageHash: await generateImageHash(offer.image.url),
      blurScore: qualityScore.blurScore,
      ocrText: ocrResult.text,
      ocrConfidence: ocrResult.confidence,
      duplicateCheck: !isDuplicate,
      locationVerified,
      timestampVerified: checkTimestamp(offer.createdAt),
      aiConfidence,
      status: aiConfidence > 0.7 ? 'verified' : 'pending'
    };

    await offer.save();
    
    console.log(`✅ Verification complete for offer ${offerId}: ${aiConfidence}`);
    
    return offer;
  } catch (error) {
    console.error(`❌ Verification failed for offer ${offerId}:`, error);
    
    // Mark as flagged if verification fails
    await OfferSubmission.findByIdAndUpdate(offerId, {
      'verification.status': 'flagged'
    });
  }
};

// Check image quality and blurriness
const checkImageQuality = async (imageUrl) => {
  try {
    // Call Python AI service for quality check
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/check-quality`, {
      image_url: imageUrl
    });
    
    return response.data;
  } catch (error) {
    console.error('Quality check failed:', error);
    return { blurScore: 0.5, quality: 'unknown' };
  }
};

// Check for duplicate images
const checkDuplicate = async (imageUrl, currentOfferId) => {
  try {
    const hash = await generateImageHash(imageUrl);
    
    // Find offers with similar hash
    const similarOffers = await OfferSubmission.find({
      _id: { $ne: currentOfferId },
      'verification.imageHash': { $exists: true }
    });

    for (const offer of similarOffers) {
      const similarity = calculateHashSimilarity(hash, offer.verification.imageHash);
      if (similarity > 0.9) {
        return true; // Duplicate found
      }
    }
    
    return false;
  } catch (error) {
    console.error('Duplicate check failed:', error);
    return false;
  }
};

// Generate perceptual hash for image
const generateImageHash = async (imageUrl) => {
  try {
    const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
    const buffer = Buffer.from(response.data);
    
    return new Promise((resolve, reject) => {
      imageHash(buffer, 16, 'hex', (error, data) => {
        if (error) reject(error);
        else resolve(data);
      });
    });
  } catch (error) {
    console.error('Hash generation failed:', error);
    return '';
  }
};

// Calculate hash similarity
const calculateHashSimilarity = (hash1, hash2) => {
  if (!hash1 || !hash2 || hash1.length !== hash2.length) return 0;
  
  let matches = 0;
  for (let i = 0; i < hash1.length; i++) {
    if (hash1[i] === hash2[i]) matches++;
  }
  
  return matches / hash1.length;
};

// Extract text using OCR
const extractTextFromImage = async (imageUrl) => {
  try {
    // Call Python AI service for OCR
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/extract-text`, {
      image_url: imageUrl
    });
    
    return response.data;
  } catch (error) {
    console.error('OCR failed:', error);
    return { text: '', confidence: 0 };
  }
};

// Verify location makes sense
const verifyLocation = async (location, storeName) => {
  try {
    // Simple distance-based verification
    // In production, you'd use Google Places API or similar
    const knownStores = [
      { name: 'walmart', coordinates: [-74.0059, 40.7128] },
      { name: 'target', coordinates: [-118.2437, 34.0522] },
      // Add more known store locations
    ];
    
    const storeNameLower = storeName.toLowerCase();
    const matchingStore = knownStores.find(store => 
      storeNameLower.includes(store.name)
    );
    
    if (matchingStore) {
      const distance = calculateDistance(
        location.coordinates,
        matchingStore.coordinates
      );
      return distance < 100000; // Within 100km
    }
    
    return true; // Default to true if store not in known list
  } catch (error) {
    console.error('Location verification failed:', error);
    return true;
  }
};

// Check if timestamp is reasonable (within 48 hours)
const checkTimestamp = (timestamp) => {
  const now = new Date();
  const submissionTime = new Date(timestamp);
  const diffHours = (now - submissionTime) / (1000 * 60 * 60);
  
  return diffHours <= 48;
};

// Calculate overall AI confidence score
const calculateConfidence = ({ qualityScore, isDuplicate, ocrResult, locationVerified }) => {
  let confidence = 0;
  
  // Image quality (30%)
  confidence += (qualityScore.blurScore || 0.5) * 0.3;
  
  // Not duplicate (25%)
  confidence += (isDuplicate ? 0 : 1) * 0.25;
  
  // OCR confidence (30%)
  confidence += (ocrResult.confidence || 0) * 0.3;
  
  // Location verified (15%)
  confidence += (locationVerified ? 1 : 0) * 0.15;
  
  return Math.min(confidence, 1);
};

// Calculate distance between two coordinates
const calculateDistance = (coords1, coords2) => {
  const [lon1, lat1] = coords1;
  const [lon2, lat2] = coords2;
  
  const R = 6371e3; // Earth's radius in meters
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c;
};

module.exports = {
  uploadImage,
  verifyOffer,
  checkImageQuality,
  checkDuplicate,
  extractTextFromImage
};
