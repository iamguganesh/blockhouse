export function accountError(error,create){
  const {code,name,status}=error;
  if(code==="weak_password" || name==="AuthWeakPasswordError" || /password should be at least 6/i.test(error.message))
    return "Choose a stronger password with at least 6 characters.";
  if(code==="email_address_invalid" || code==="validation_failed") return "Check your email address and password.";
  if(code==="email_address_not_authorized") return "Confirmation email unavailable for this address. Try Google.";
  if(code==="email_not_confirmed") return "Open the confirmation link in your email first.";
  if(code==="user_already_exists" || code==="email_exists") return "Already registered. Use Sign in or the Google button.";
  if(code==="signup_disabled") return "New registrations are temporarily closed.";
  if(code==="invalid_credentials") return "Check your email and password. Used Google before? Tap the Google icon.";
  if(status===429 || code==="over_email_send_rate_limit") return "Too many attempts. Please wait before trying again.";
  if(status===0 || name==="AuthRetryableFetchError" && !status || error.message==="Failed to fetch")
    return "Couldn’t reach Blockhouse. Check your connection and retry.";
  return create?"Couldn’t create your account. Try again later.":"Couldn’t sign in. Try again later.";
}
