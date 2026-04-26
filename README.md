# DNA Provenance Passport

Code-signing for synthetic DNA designs.

DNA Provenance Passport is a defensive biosecurity software demo for the AIxBio Hackathon. It shows how a DNA design file could carry provenance evidence: who signed it, whether the sequence changed after signing, whether the designer is certified in a local registry, and what review decision should follow.

## What The Prototype Does

- Registers mock verified designer profiles in local browser state.
- Generates browser-local ECDSA P-256 signing keys with the Web Crypto API.
- Accepts harmless mock DNA sequences in FASTA format.
- Normalizes FASTA input by removing header lines and whitespace, uppercasing bases, and allowing only `A`, `T`, `G`, `C`, and `N`.
- Hashes the normalized sequence with SHA-256.
- Signs the sequence hash, not the raw sequence.
- Generates a provenance certificate with designer metadata, timestamp, sequence hash, signature, algorithm, and certificate ID.
- Verifies sequence hash match, certificate signature validity, local certification status, and post-signing sequence changes.
- Returns `VERIFIED`, `UNSIGNED`, `MODIFIED`, `UNKNOWN_DESIGNER`, or `INVALID_SIGNATURE`.

## How To Run Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## How To Build

```bash
npm run build
```

Vite builds the production site to the `dist` directory.

## Production Check

```bash
npm run build
npm run preview
```

Use the preview URL printed by Vite to inspect the production build locally.

## Demo Scenarios

- Verified harmless construct: the mock sequence matches the certificate, the signature is valid, and the designer is certified.
- Same construct altered by one base pair: a certificate exists, but the recomputed sequence hash does not match.
- Unsigned sequence: no certificate is supplied.
- Sequence signed by non-certified designer: a certificate exists, but the designer is not certified in the local registry.

## Safety And Scope

This project is a demo-only biosecurity prototype. It uses harmless mock DNA sequences and simulated/local cryptographic credentials. It is not for real synthesis authorization, clinical use, regulatory compliance, or operational biosecurity decisions.

- No real pathogenic DNA sequences are included.
- No wet-lab protocols, synthesis instructions, organism engineering guidance, or screening evasion instructions are included.
- The local designer registry is mock data for demonstration only.
- Browser-held keys are acceptable for a hackathon demo, but production use would require secure institutional key management, revocation, access control, and audit logs.
- Provenance complements existing DNA sequence screening and institutional review; it does not replace them.

## Deployment

### Vercel

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`

### Netlify

- Build command: `npm run build`
- Publish directory: `dist`

## Future Work

- Integration with DNA synthesis provider order systems.
- Integration with benchtop synthesizer firmware.
- Privacy-preserving credentials.
- Institutional certification and revocation workflows.
- Audit logs.
- Policy standards for provenance certificate formats.
- Optional molecular watermarking, but only as a secondary layer.
- Interoperability with existing sequence screening tools.

## Hackathon Demo Script

- Open the app
- Show the explanation card: “Screening asks whether DNA is risky; provenance asks whether DNA is trusted.”
- Register or select a certified designer
- Paste the harmless mock sequence
- Generate a provenance certificate
- Verify the original sequence and show VERIFIED
- Change one base and verify again to show MODIFIED
- Try verification without a certificate and show UNSIGNED
- Try a certificate from an uncertified designer and show UNKNOWN DESIGNER
