// Local unlock for this static prototype. No account or server session is created.
window.devicePasskey = (() => {
  const storageKey = 'localPasskey.v1';
  const supported = window.isSecureContext && !!location.hostname &&
    !!window.PublicKeyCredential && !!navigator.credentials && !!window.crypto?.subtle &&
    typeof window.AuthenticatorAttestationResponse?.prototype.getPublicKey === 'function';
  const random = () => crypto.getRandomValues(new Uint8Array(32));
  const encode = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)));
  const decode = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
  const hash = data => crypto.subtle.digest('SHA-256', data);
  const algorithm = {name:'ECDSA', namedCurve:'P-256'};
  const importKey = bytes => crypto.subtle.importKey('spki', bytes, algorithm, false, ['verify']);

  async function validate(clientData, auth, challenge, type) {
    const client = JSON.parse(new TextDecoder().decode(clientData));
    const expected = encode(challenge).replaceAll('+','-').replaceAll('/','_').replace(/=+$/, '');
    const domainHash = await hash(new TextEncoder().encode(location.hostname));
    if (client.type !== type || client.challenge !== expected || client.origin !== location.origin ||
        client.crossOrigin || auth.length < 37 || (auth[32] & 5) !== 5 ||
        encode(auth.slice(0,32)) !== encode(domainHash)) throw Error('Invalid WebAuthn response');
  }

  async function enroll(signal) {
    const challenge = random();
    const credential = await navigator.credentials.create({signal, publicKey:{
      challenge, rp:{name:'Локальный макет — ' + location.hostname},
      user:{id:random(), name:'local', displayName:'Локальный профиль'},
      pubKeyCredParams:[{type:'public-key', alg:-7}],
      authenticatorSelection:{authenticatorAttachment:'platform', userVerification:'required', residentKey:'preferred'},
      timeout:60000, attestation:'none'
    }});
    const response = credential.response;
    await validate(response.clientDataJSON, new Uint8Array(response.getAuthenticatorData()), challenge, 'webauthn.create');
    const key = response.getPublicKey();
    await importKey(key);
    if (!signal.aborted) localStorage.setItem(storageKey, JSON.stringify({id:encode(credential.rawId), key:encode(key)}));
  }

  // Convert WebAuthn's DER-encoded ES256 signature to Web Crypto's fixed r || s.
  function rawSignature(buffer) {
    const bytes = new Uint8Array(buffer);
    const raw = new Uint8Array(64);
    if (bytes[0] !== 48 || bytes[1] !== bytes.length-2) throw Error('Invalid signature');
    let offset = 2;
    for (const end of [32,64]) {
      if (bytes[offset++] !== 2) throw Error('Invalid integer');
      const length = bytes[offset++];
      const value = bytes.slice(offset, offset+length);
      if (!length || length>33 || value.length!==length || (value[0]&128) ||
          (length>1 && value[0]===0 && !(value[1]&128))) throw Error('Invalid ES256 value');
      const part = value.slice(-32);
      raw.set(part,end-part.length);
      offset += length;
    }
    if (offset !== bytes.length) throw Error('Invalid signature length');
    return raw;
  }

  async function verify(saved, signal) {
    const challenge = random();
    const credential = await navigator.credentials.get({signal, publicKey:{
      challenge, userVerification:'required', timeout:60000,
      allowCredentials:[{type:'public-key', id:decode(saved.id), transports:['internal']}]
    }});
    if (encode(credential.rawId) !== saved.id) throw Error('Unexpected passkey');
    const response = credential.response;
    const auth = new Uint8Array(response.authenticatorData);
    await validate(response.clientDataJSON, auth, challenge, 'webauthn.get');
    const signed = new Uint8Array(auth.length+32);
    signed.set(auth);
    signed.set(new Uint8Array(await hash(response.clientDataJSON)),auth.length);
    const ok = await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},await importKey(decode(saved.key)),
      rawSignature(response.signature), signed);
    if (!ok || signal.aborted) throw Error('Passkey verification failed');
  }
  return {supported, read:()=>JSON.parse(localStorage.getItem(storageKey)), enroll, verify};
})();
