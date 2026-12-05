# WizWallet — visual identity

Wally is an original anthropomorphic blue wallet with a gold W$ coin, card, clasp, white gloves and blue shoes. Palette: navy #142E4B, ocean #087DA9, gold #EABF55, red #B82335, cloud #F4F7FB. Keep the same silhouette across appearances.

## Reuse
- wally.js: createWally(pose, sizeClass), or empty decorative host with data-wally="welcome". Poses: welcome, celebrate, thinking, guide, encourage, rest. All geometry is constant, SVG is inline; no third-party requests or images.
- brand.css: responsive sizing, monochrome alternative for accessibility palettes.
- assets/wiz-pattern.svg: repeat motif with coins, wallet and sparkles.

Use art within existing space, not extra cards or navigation. Keep compact mascot artwork visible on narrow screens; wrap or stack when enlarged text needs more room. Use contextual poses in module headers and relevant empty states, without floating overlays. Keep actual feedback in text. Contextual finite visibility-triggered greetings, thinking tilts, celebration bounces and gentle floats are allowed; never use perpetual motion or cover controls. Respect both system and in-app reduced-motion preferences. Mascot is decorative (aria-hidden); never replace functional icons, avatars, balances, QR codes, warnings or instructions. Staff surfaces stay restrained. Do not recolor semantic credit/debit or puzzle statuses. Existing app logo and PWA icons are retained.

Review browser/device layout, high contrast, font enlargement and small screens. No changes to accounts, auth, ledger, or school release requirements.

## Typography

Default: Open Sans, locally hosted variable regular and italic (SIL OFL; license in `assets/fonts/OFL-Open-Sans.txt`). Based on school-provided brand guidance, use uppercase and weight 750–800 for module titles and short labels; regular 400 for body text, 650 for actions, and italic for supplementary guidance. Preserve sentence case for questions, instructional examples, personal names and user-generated content. Keep the readability scale and alternate Arial/Verdana preferences. Avoid long uppercase paragraphs.
