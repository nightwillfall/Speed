export interface VerifiedSpec {
  sizeBadge: string;
  overallLength?: string;
  headTeeth?: string;
  tailTeeth?: string;
  rotaryRingPosition?: string;
  colorOrFinish?: string;
  diameter?: string;
  platformHint?: string;
  catalogPage?: number;
}

// 100% verified directly from Speed's reviewed product catalog pages (pages 2–10)
export const verifiedSpecsByOem: Record<string, VerifiedSpec> = {
  // Drive Shafts (Catalog Pages 2–7)
  '271002072': { sizeBadge: '457 mm', overallLength: '457 mm', headTeeth: '18T', tailTeeth: '18T', rotaryRingPosition: '88 mm', platformHint: 'Sea-Doo Spark 900 / HO / TRIXX', catalogPage: 2 },
  '271002059': { sizeBadge: '529.5 mm', overallLength: '529.5 mm', headTeeth: '18T', tailTeeth: '22T', rotaryRingPosition: '88 mm', platformHint: 'Sea-Doo Series (18T / 22T)', catalogPage: 2 },
  '271001719': { sizeBadge: '591.5 mm', overallLength: '591.5 mm', headTeeth: '22T', tailTeeth: '28T', rotaryRingPosition: '118.5 mm', platformHint: 'Sea-Doo Series (ref 271001550)', catalogPage: 2 },
  '271002105': { sizeBadge: '451 mm', overallLength: '451 mm', headTeeth: '18T', tailTeeth: '18T', rotaryRingPosition: '72 mm', platformHint: 'Sea-Doo Series (pair 271002205)', catalogPage: 3 },
  '271002205': { sizeBadge: '451 mm', overallLength: '451 mm', headTeeth: '18T', tailTeeth: '18T', rotaryRingPosition: '72 mm', platformHint: 'Sea-Doo Series (pair 271002105)', catalogPage: 3 },
  '271002004': { sizeBadge: '591.5 mm', overallLength: '591.5 mm', headTeeth: '22T', tailTeeth: '22T', rotaryRingPosition: '143.2 mm', platformHint: 'Sea-Doo Series (22T / 22T)', catalogPage: 3 },
  '271002220': { sizeBadge: '630 mm', overallLength: '630 mm', headTeeth: '22T', tailTeeth: '28T', rotaryRingPosition: '195.7 mm', platformHint: 'Sea-Doo Series (630 mm)', catalogPage: 3 },
  '271002103': { sizeBadge: '642 mm', overallLength: '642 mm', headTeeth: '22T', tailTeeth: '28T', rotaryRingPosition: '207 mm', platformHint: 'Sea-Doo Long Shaft (642 mm)', catalogPage: 4 },
  '271002274': { sizeBadge: '631 mm', overallLength: '631 mm', headTeeth: '22T', tailTeeth: '28T', rotaryRingPosition: '90 mm', platformHint: 'Sea-Doo Series (Rotary 90 mm)', catalogPage: 4 },
  '271002217': { sizeBadge: '536.3 mm', overallLength: '536.3 mm', headTeeth: '22T', tailTeeth: '28T', rotaryRingPosition: '104 mm', platformHint: 'Sea-Doo Series (536.3 mm)', catalogPage: 4 },
  '271001974': { sizeBadge: '591.5 mm', overallLength: '591.5 mm', headTeeth: '22T', tailTeeth: '28T', rotaryRingPosition: '143.2 mm', platformHint: 'Sea-Doo GTX 300 / RXT 300 / Wake Pro 230', catalogPage: 5 },
  '271002098': { sizeBadge: '591.5 mm', overallLength: '591.5 mm', headTeeth: '22T', tailTeeth: '28T', rotaryRingPosition: '159 mm', platformHint: 'Sea-Doo Series (Rotary 159 mm)', catalogPage: 5 },
  '271002214': { sizeBadge: '581 mm', overallLength: '581 mm', headTeeth: '22T', tailTeeth: '28T', rotaryRingPosition: '148.5 mm', platformHint: 'Sea-Doo Series (581 mm)', catalogPage: 5 },
  '271002210': { sizeBadge: '580.6 mm', overallLength: '580.6 mm', headTeeth: '22T', tailTeeth: '22T', rotaryRingPosition: '148.5 mm', platformHint: 'Sea-Doo Series (580.6 mm)', catalogPage: 6 },
  '271002097': { sizeBadge: '591.5 mm', overallLength: '591.5 mm', headTeeth: '22T', tailTeeth: '22T', rotaryRingPosition: '159.5 mm', platformHint: 'Sea-Doo Series (Rotary 159.5 mm)', catalogPage: 6 },
  '271002212': { sizeBadge: '536.3 mm', overallLength: '536.3 mm', headTeeth: '22T', tailTeeth: '22T', rotaryRingPosition: '103.7 mm', platformHint: 'Sea-Doo Series (22T / 22T)', catalogPage: 6 },
  '271001724': { sizeBadge: '592 mm', overallLength: '592 mm', headTeeth: '22T', tailTeeth: '22T', rotaryRingPosition: '119.5 mm', platformHint: 'Sea-Doo Series (592 mm)', catalogPage: 7 },
  '271001601': { sizeBadge: '631 mm', overallLength: '631 mm', headTeeth: '22T', tailTeeth: '28T', rotaryRingPosition: '164.7 mm', platformHint: 'Sea-Doo Series (Rotary 164.7 mm)', catalogPage: 7 },

  // Wear Rings (Catalog Pages 8–10 + Yamaha 155mm)
  '277001741': { sizeBadge: 'White Composite', colorOrFinish: 'White Flanged', platformHint: 'Sea-Doo Series (group 277002318)', catalogPage: 8 },
  '277002318': { sizeBadge: 'White Composite', colorOrFinish: 'White Flanged', platformHint: 'Sea-Doo Series (group 277001741)', catalogPage: 8 },
  '277001874': { sizeBadge: 'Black Slotted', colorOrFinish: 'Black Notched', platformHint: 'Sea-Doo Series', catalogPage: 8 },
  '267000638': { sizeBadge: 'Yellow Sleeve', colorOrFinish: 'Yellow Smooth', platformHint: 'Sea-Doo Series (group 267000917)', catalogPage: 9 },
  '267000917': { sizeBadge: 'Yellow Sleeve', colorOrFinish: 'Yellow Smooth', platformHint: 'Sea-Doo Series (group 267000638)', catalogPage: 9 },
  '267000419': { sizeBadge: 'Blue Sleeve', colorOrFinish: 'Blue Smooth', platformHint: 'Sea-Doo Series', catalogPage: 9 },
  '267000372': { sizeBadge: 'Grey Sleeve', colorOrFinish: 'Grey Smooth', platformHint: 'Sea-Doo Series', catalogPage: 9 },
  '267000897': { sizeBadge: 'Orange Sleeve', colorOrFinish: 'Orange Smooth', platformHint: 'Sea-Doo Series', catalogPage: 9 },
  '267000617': { sizeBadge: 'Black Ribbed', colorOrFinish: 'Black Ribbed Outer', platformHint: 'Sea-Doo Series (267000813 / 925)', catalogPage: 10 },
  '267000813': { sizeBadge: 'Black Ribbed', colorOrFinish: 'Black Ribbed Outer', platformHint: 'Sea-Doo Series (267000617 / 925)', catalogPage: 10 },
  '267000925': { sizeBadge: 'Black Ribbed', colorOrFinish: 'Black Ribbed Outer', platformHint: 'Sea-Doo Series (267000617 / 813)', catalogPage: 10 },
  '6CR-R1312-00-00': { sizeBadge: '155 mm Stainless', diameter: '155 mm', colorOrFinish: 'Stainless Steel', platformHint: 'Yamaha WaveRunner 155 mm' },

  // Carbon Ring & Gear Unit highlights
  '295501204': { sizeBadge: 'Standard Kit', platformHint: 'Sea-Doo Carbon Ring Kit', catalogPage: 11 },
  '295501206': { sizeBadge: 'Full Assembly', platformHint: 'Sea-Doo Carbon Ring Assembly', catalogPage: 11 },
  '6ET-17800-10': { sizeBadge: '27-Roller Clutch', platformHint: 'Yamaha GP1800 / FZR / FZS / FX-SHO', catalogPage: 39 },
  '6S5-R1321-04-00': { sizeBadge: 'Yamaha OEM', platformHint: 'Yamaha FX / FZS / FZR', catalogPage: 42 },
  '6ET-13750-01': { sizeBadge: 'Throttle Assy', platformHint: 'Yamaha 1.8L (6S5-13750-11/13)', catalogPage: 41 },
};
