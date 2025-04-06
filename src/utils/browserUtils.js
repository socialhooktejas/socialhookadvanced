/**
 * Browser Utilities
 * 
 * This module provides utilities for URL handling, security, and other browser functions.
 */

import { isSearchUrl } from './searchEngines';

/**
 * Formats a URL for display in the address bar
 * Removes protocol and trailing slashes for cleaner appearance
 * 
 * @param {string} url The URL to format
 * @returns {string} The formatted URL
 */
export const formatUrlForDisplay = (url) => {
  if (!url) return '';
  
  try {
    // Handle about:blank and other special URLs
    if (url.startsWith('about:') || url.startsWith('chrome:')) {
      return url;
    }
    
    // Try to parse the URL
    let formatted = url;
    
    // Remove protocol
    formatted = formatted.replace(/^https?:\/\//, '');
    
    // Remove trailing slash
    formatted = formatted.replace(/\/$/, '');
    
    return formatted;
  } catch (error) {
    return url;
  }
};

/**
 * Formats a URL for navigation
 * Ensures the URL has a protocol
 * 
 * @param {string} url The URL to format
 * @returns {string} The formatted URL for navigation
 */
export const formatUrlForNavigation = (url) => {
  if (!url) return 'about:blank';
  
  // Handle about: and chrome: URLs
  if (url.startsWith('about:') || url.startsWith('chrome:')) {
    return url;
  }
  
  // Handle URLs that already have a protocol
  if (url.match(/^[a-zA-Z]+:\/\//)) {
    return url;
  }
  
  // If it looks like a search query, return as is for the caller to handle
  if (url.includes(' ') || !url.includes('.')) {
    return url;
  }
  
  // Add https:// by default
  return `https://${url}`;
};

/**
 * Extracts domain from a URL
 * 
 * @param {string} url The URL
 * @returns {string|null} The domain or null if invalid
 */
export const extractDomain = (url) => {
  try {
    if (!url) return null;
    
    // Handle special URLs
    if (url.startsWith('about:') || url.startsWith('chrome:')) {
      return url;
    }
    
    const hostname = new URL(
      url.startsWith('http') ? url : `https://${url}`
    ).hostname;
    
    return hostname;
  } catch (error) {
    return null;
  }
};

/**
 * Checks if a URL is secure (uses HTTPS)
 * 
 * @param {string} url The URL to check
 * @returns {boolean} Whether the URL is secure
 */
export const isSecureUrl = (url) => {
  try {
    // Special URLs are considered secure
    if (url.startsWith('about:') || url.startsWith('chrome:')) {
      return true;
    }
    
    return url.startsWith('https://');
  } catch (error) {
    return false;
  }
};

/**
 * Determines security level of a URL
 * - secure: HTTPS with valid certificate
 * - warning: HTTP but not secure
 * - danger: Known phishing or malware
 * 
 * @param {string} url The URL to check
 * @returns {string} The security level: 'secure', 'warning', or 'danger'
 */
export const getUrlSecurityLevel = (url) => {
  // This is a simplified version - in a real implementation, you would check against
  // a phishing database or use a security API
  
  if (!url || url === 'about:blank') {
    return 'secure';
  }
  
  if (isSecureUrl(url)) {
    return 'secure';
  }
  
  return 'warning';
};

/**
 * Determines if a URL is a video URL
 * Used for the video downloader feature
 * 
 * @param {string} url The URL to check
 * @returns {boolean} Whether the URL is a video URL
 */
export const isVideoUrl = (url) => {
  const videoPatterns = [
    /youtube\.com\/watch/,
    /vimeo\.com\//,
    /dailymotion\.com\/video/,
    /facebook\.com\/.*\/videos\//,
    /twitch\.tv\//,
    /\.mp4$/,
    /\.webm$/,
    /\.ogg$/,
    /\.mov$/
  ];
  
  return videoPatterns.some(pattern => pattern.test(url));
};

/**
 * Intercepts a URL request and determines if it should be blocked
 * Used for ad blocking and security features
 * 
 * @param {Object} request The request object
 * @param {Object} securitySettings Security settings
 * @returns {boolean} Whether the request should be allowed
 */
export const shouldBlockRequest = (request, securitySettings) => {
  const { url } = request;
  
  // Skip interception if ad block is disabled
  if (!securitySettings.adBlockEnabled) {
    return false;
  }
  
  // Very simple ad blocking implementation
  // In a real implementation, you would use a comprehensive filter list
  const adPatterns = [
    /ad[s]?[0-9]*\./, // ads.example.com, ad1.example.com
    /adserv(er)?/, // adserver.example.com
    /banner/, // banner.example.com
    /analytic(s)?/, // analytics.example.com
    /tracker/, // tracker.example.com
    /pixel/, // pixel.example.com
    /count(er)?/, // counter.example.com
    /doubleclick\.net/,
    /googlesyndication\.com/,
    /googleadservices\.com/,
    /google-analytics\.com/,
    /facebook\.com\/tr/,
    /facebook\.net\//, // For Facebook tracking pixels
  ];
  
  return adPatterns.some(pattern => pattern.test(url));
};

/**
 * Checks if URL represents a downloadable file
 * 
 * @param {string} url The URL to check
 * @returns {boolean} Whether the URL is a downloadable file
 */
export const isDownloadableUrl = (url) => {
  const downloadExtensions = [
    // Documents
    '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', 
    // Archives
    '.zip', '.rar', '.7z', '.tar', '.gz', 
    // Media
    '.mp3', '.mp4', '.wav', '.avi', '.mov', '.flac',
    // Images
    '.jpg', '.jpeg', '.png', '.gif', '.bmp', '.svg',
    // Other
    '.exe', '.apk', '.dmg', '.iso'
  ];
  
  return downloadExtensions.some(ext => url.toLowerCase().endsWith(ext));
};

/**
 * Sanitizes JavaScript code for injection
 * Makes sure the code doesn't contain harmful operations
 * 
 * @param {string} code JavaScript code to sanitize
 * @returns {string} Sanitized code
 */
export const sanitizeJavaScript = (code) => {
  // This is a very basic implementation
  // In a real implementation, you would use a JS sanitizer library
  
  // Remove potentially harmful globals
  const sanitized = code
    .replace(/window\.(location|top|parent|opener)/g, 'undefined')
    .replace(/document\.cookie/g, 'undefined')
    .replace(/localStorage/g, 'undefined')
    .replace(/sessionStorage/g, 'undefined')
    .replace(/indexedDB/g, 'undefined');
    
  return `
    (function() {
      try {
        ${sanitized}
      } catch (error) {
        console.error('Script injection error:', error);
      }
    })();
  `;
};

export default {
  formatUrlForDisplay,
  formatUrlForNavigation,
  extractDomain,
  isSecureUrl,
  getUrlSecurityLevel,
  isVideoUrl,
  shouldBlockRequest,
  isDownloadableUrl,
  sanitizeJavaScript
}; 