// DEV NOTE: Replace 'sb' with your actual sandbox or production client ID.
const CLIENT_ID = 'sb';
const SCRIPT_ID = 'paypal-sdk-script';
// Augment the Window interface to include the paypal property
declare global {
  interface Window {
    paypal?: any; // Using 'any' for simplicity, can be replaced with more specific PayPal types if available
  }
}
let scriptPromise: Promise<typeof window.paypal> | null = null;
export function loadPayPalSDK(): Promise<typeof window.paypal> {
  if (scriptPromise) {
    return scriptPromise;
  }
  scriptPromise = new Promise((resolve, reject) => {
    if (window.paypal) {
      resolve(window.paypal);
      return;
    }
    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = `https://www.paypal.com/sdk/js?client-id=${CLIENT_ID}&currency=USD&intent=capture`;
    script.async = true;
    script.onload = () => {
      if (window.paypal) {
        resolve(window.paypal);
      } else {
        reject(new Error('PayPal SDK not available after script load.'));
      }
    };
    script.onerror = () => {
      reject(new Error('Failed to load PayPal SDK script.'));
    };
    document.body.appendChild(script);
  });
  return scriptPromise;
}