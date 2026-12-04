const emailInput = document.querySelector('#watcha-email');
const sendCodeButton = document.querySelector('#watcha-send-code');
const codeStep = document.querySelector('#watcha-code-step');
const codeInput = document.querySelector('#watcha-code');
const checkoutButton = document.querySelector('#watcha-checkout');
const checkoutStatus = document.querySelector('#watcha-checkout-status');
const signOutButton = document.querySelector('#watcha-sign-out');
let signedIn = false;
let codeSent = false;
let proAlreadyActive = false;

function showSignedIn() {
  signedIn = true;
  emailInput.hidden = true;
  sendCodeButton.hidden = true;
  codeStep.hidden = false;
  codeInput.hidden = true;
  codeStep.querySelector('label').hidden = true;
  signOutButton.hidden = false;
  checkoutButton.textContent = 'Continue to checkout →';
}

signOutButton.addEventListener('click', async () => {
  signOutButton.disabled = true;
  try {
    const response = await fetch('/api/account/logout', { method: 'POST' });
    if (!response.ok) throw new Error('Could not sign out. Please try again.');
    window.location.reload();
  } catch (error) {
    checkoutStatus.textContent = error.message;
    signOutButton.disabled = false;
  }
});

async function continueToCheckout() {
  checkoutStatus.textContent = 'Checking Pro access…';
  const response = await fetch('/api/watcha/access', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{}'
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) throw new Error(result?.error || 'Checkout is temporarily unavailable.');
  if (result.access === 'granted' && result.entitlement_type === 'permanent') {
    proAlreadyActive = true;
    checkoutStatus.textContent = 'Pro is active on this account. Open the beat maker to use it.';
    checkoutButton.textContent = 'Open the beat maker →';
    return;
  }
  if (result.access !== 'purchase_required' || !result.purchase?.url) throw new Error('Checkout is not ready yet. Please try again later.');
  window.location.assign(result.purchase.url);
}

sendCodeButton.addEventListener('click', async () => {
  sendCodeButton.disabled = true;
  checkoutStatus.textContent = 'Sending a sign-in code…';
  try {
    const response = await fetch('/api/account/request-code', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: emailInput.value.trim() })
    });
    const result = await response.json().catch(() => null);
    if (!response.ok) throw new Error(result?.error || 'Could not send the sign-in email.');
    codeSent = true;
    codeStep.hidden = false;
    codeInput.hidden = false;
    codeInput.focus();
    checkoutStatus.textContent = 'Check your email for the six-digit code. It expires in 10 minutes.';
  } catch (error) {
    checkoutStatus.textContent = error.message || 'Could not send the sign-in email.';
  } finally {
    sendCodeButton.disabled = false;
  }
});

checkoutButton.addEventListener('click', async () => {
  if (proAlreadyActive) { window.location.assign('/#studio'); return; }
  checkoutButton.disabled = true;
  try {
    if (!signedIn) {
      if (!codeSent) throw new Error('Email yourself a sign-in code first.');
      checkoutStatus.textContent = 'Verifying your code…';
      const response = await fetch('/api/account/verify-code', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: emailInput.value.trim(), code: codeInput.value.trim() })
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.authenticated !== true) throw new Error(result?.error || 'The code could not be verified.');
      showSignedIn();
    }
    await continueToCheckout();
  } catch (error) {
    checkoutStatus.textContent = error.message || 'Could not continue. Please try again.';
  } finally {
    checkoutButton.disabled = false;
  }
});

fetch('/api/account/session')
  .then(response => response.ok ? response.json() : null)
  .then(result => { if (result?.authenticated) showSignedIn(); })
  .catch(() => {});
