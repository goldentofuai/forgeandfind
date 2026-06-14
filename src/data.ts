import { Maker, CraftCategory } from './types';

import ceramicsImg from './assets/images/ceramics_stoneware_1781382098022.jpg';
import leatherImg from './assets/images/leather_coasters_1781382113113.jpg';
import woodworkImg from './assets/images/woodwork_bowls_1781382127173.jpg';
import jewelleryImg from './assets/images/jewellery_pendant_1781382142676.jpg';
import glassworkImg from './assets/images/glasswork_vessels_1781382155489.jpg';
import textilesImg from './assets/images/textiles_cushions_1781382168701.jpg';

export const CRAFT_CATEGORIES: CraftCategory[] = [
  {
    id: 'ceramics',
    name: 'Ceramics',
    priceRange: 'Entry £15–£40 | Mid £40–£150 | Premium £150+',
    description: 'Stoneware and porcelain thrown on kick-wheels, glazed with locally gathered clays and minerals.',
    makersCount: 42,
    featuredMakerName: 'Clara Thorne',
    imageAvailable: true,
    imageUrl: ceramicsImg
  },
  {
    id: 'leather-goods',
    name: 'Leather Goods',
    priceRange: 'Entry £15–£40 | Mid £40–£150 | Premium £150+',
    description: 'Heirloom goods crafted from premium vegetable-tanned British hides and hand-stitched with waxed linen threads.',
    makersCount: 28,
    featuredMakerName: 'Arthur Finch',
    imageAvailable: true,
    imageUrl: leatherImg
  },
  {
    id: 'woodwork',
    name: 'Woodwork',
    priceRange: 'Entry £15–£40 | Mid £40–£150 | Premium £150+',
    description: 'Tactile kitchenwares and modern furniture carved from storm-fallen UK timber, treated with natural beeswax finishes.',
    makersCount: 35,
    featuredMakerName: 'Rowan Oak',
    imageAvailable: true,
    imageUrl: woodworkImg
  },
  {
    id: 'jewellery',
    name: 'Jewellery',
    priceRange: 'Entry £15–£40 | Mid £40–£150 | Premium £150+',
    description: 'Delicate fine pieces cast in recycled noble metals and integrated with hand-gathered British coast sea glass.',
    makersCount: 51,
    featuredMakerName: 'Saffron Sterling',
    imageAvailable: true,
    imageUrl: jewelleryImg
  },
  {
    id: 'glasswork',
    name: 'Glasswork',
    priceRange: 'Entry £15–£40 | Mid £40–£150 | Premium £150+',
    description: 'Free-blown and stained decorative works sculpted by breath and fire, drawing on historic British coastal glasswork traditions.',
    makersCount: 19,
    featuredMakerName: 'Hugo Frost',
    imageAvailable: true,
    imageUrl: glassworkImg
  },
  {
    id: 'textiles',
    name: 'Textiles',
    priceRange: 'Entry £15–£40 | Mid £40–£150 | Premium £150+',
    description: 'Throws, runners, and hand-woven cushions crafted on traditional vintage floor looms using organic British wool and flax.',
    makersCount: 33,
    featuredMakerName: 'Elspeth Campbell',
    imageAvailable: true,
    imageUrl: textilesImg
  }
];

export const MAKERS: Maker[] = [
  {
    id: 'clara-thorne',
    name: 'Clara Thorne',
    location: 'Bristol, Avon',
    category: 'ceramics',
    isVerified: true,
    bio: 'Clara blends the rich red iron clay of the Avon valley with minimalist glazes inspired by Clifton Suspension Bridge at dusk. Her work explores functional symmetry, each piece thrown on a kick-wheel in her wind-powered allotment studio.',
    featuredProduct: {
      name: 'Stoneware Ribbed Ochre Tea Jar',
      price: 65,
      priceTier: 'Mid',
      description: 'A quiet, ribbed kitchen vessel glazed in wild harvested clay slip.'
    },
    imageAvailable: false // Fallback parchment placeholder will show!
  },
  {
    id: 'arthur-finch',
    name: 'Arthur Finch',
    location: 'Bath, Somerset',
    category: 'leather goods',
    isVerified: true,
    bio: 'Arthur hand-stitches heirloom leather bags in a restored watermill using ethically sourced vegetable-tanned Somerset hides. Each cut, burnish, and stitch is guided by century-old tools passed down through four generations of saddlers.',
    featuredProduct: {
      name: 'Waterproof Wax-Lined Cartridge Case',
      price: 165,
      priceTier: 'Premium',
      description: 'An exceptional full-grain leather satchel built for a lifetime of wild travel.'
    },
    imageAvailable: true
  },
  {
    id: 'rowan-oak',
    name: 'Rowan Oak',
    location: 'Cotswolds, Gloucestershire',
    category: 'woodwork',
    isVerified: true,
    bio: 'Rowan rescues fallen English oak and ash trees from neighborhood copses to carve tactile kitchenwares and organic furniture. His work maintains the natural live edge, celebrating historical faults, knots, and storm-borne grain lines.',
    featuredProduct: {
      name: 'Chiselled Sycamore Butter Server',
      price: 24,
      priceTier: 'Entry',
      description: 'A tactile, hand-shaved butter dish finished with premium organic food-safe seed oil.'
    },
    imageAvailable: false // Fallback parchment placeholder will show!
  },
  {
    id: 'saffron-sterling',
    name: 'Saffron Sterling',
    location: 'Stroud, Gloucestershire',
    category: 'jewellery',
    isVerified: true,
    bio: 'Saffron designs delicate sterling silver and sea glass jewellery in her sunlit hill studio. She personally scours the wild coastlines of the Southwest to salvage glass tumbled by forty years of North Atlantic tides.',
    featuredProduct: {
      name: 'Cornish Horizon Sea Glass Pendant',
      price: 85,
      priceTier: 'Mid',
      description: 'A sea foam green glass nugget enclosed in a subtle twig-like sterling silver bezel.'
    },
    imageAvailable: true
  },
  {
    id: 'hugo-frost',
    name: 'Hugo Frost',
    location: 'Bristol, Avon',
    category: 'glasswork',
    isVerified: true,
    bio: 'Hugo employs traditional free-blown methods to sculpt glowing glass vessels inspired by British coastal estuaries. Working beside the Bristol harbor, his technique relies entirely on hand-tooling hot glass at twelve-hundred degrees Celsius.',
    featuredProduct: {
      name: 'Fluted Amber Glass Decanter',
      price: 120,
      priceTier: 'Mid',
      description: 'A gorgeous warm amber water carafe showing delicate hand-tooling spiral ridges.'
    },
    imageAvailable: false // Fallback parchment placeholder will show!
  },
  {
    id: 'elspeth-campbell',
    name: 'Elspeth Campbell',
    location: 'Penzance, Cornwall',
    category: 'textiles',
    isVerified: true,
    bio: 'Elspeth weaves structural linen throws and cushions from organic, soil-association certified flax fields in her coastal workshop. Her hand-loomed patterns are woven in rhythm with the rugged Cornish sea swells outside her door.',
    featuredProduct: {
      name: 'Hand-Woven Cornish Flax Floor Cushion',
      price: 195,
      priceTier: 'Premium',
      description: 'A grand heavyweight linen canvas floor cushion, stuffed with regional pure fleece wool.'
    },
    imageAvailable: true
  }
];
