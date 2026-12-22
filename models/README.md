# Mouth and tooth models

Both files are binary glTF 2.0. Treat one coordinate unit as **1 cm**. +Y is up, +Z faces the viewer and +X is the patient's left (screen right from +Z). Positions below are in centimetres.

## mouth.glb

The default pose is closed. Scene roots and their children are

- `UpperJaw` at (0, 0, 0) with `Gum_Upper`, `Palate`, `Uvula`, `Lip_Upper`, `Tooth_11`–`Tooth_18` and `Tooth_21`–`Tooth_28`.
- `LowerJaw` at (0, 1.6, −6) with `Gum_Lower`, `Tongue`, `FloorOfMouth`, `Lip_Lower`, `Tooth_31`–`Tooth_38` and `Tooth_41`–`Tooth_48`.
- `Throat` stays fixed and includes both tonsil bulges.

**Positive local X rotation opens the mouth.** Set `LowerJaw.rotation.x` from 0 to about 0.5 radians. At +0.5 the neck of `Tooth_31` moves from (0.25, −0.83, 1.90) to (0.25, −4.32, −0.23).

FDI quadrants 1–4 are upper right, upper left, lower left and lower right. The second digit runs from central incisor (1) to third molar (8). Each tooth pivots at its cervical centre. Orientation is baked into its vertices, so crowns point down in the upper jaw and up in the lower jaw. Each glTF tooth mesh contains `Mat_Enamel` and `Mat_Root` primitives. Three.js may load these as children of a group. Transform the named parent to move the whole tooth.

## tooth-section.glb

View along −Z from +Z. The longitudinal cut is centred on the XY plane at Z = 0, with the retained half behind it and the crown up. The eight scene roots are `Enamel`, `Dentin`, `Pulp`, `Cementum`, `PeriodontalLigament`, `Gingiva`, `AlveolarBone` and `NervesVessels`. The last mesh contains `Mat_Nerve`, `Mat_Artery` and `Mat_Vein`. These fine tubes rise up to 0.021 cm above the cut for visibility.

## Rebuild and verify

From the repository root with Node 24, run `npm run models` followed by `node scripts/check-models.mjs`. The checker reports world bounds and triangle counts. Jaw totals include their children.
