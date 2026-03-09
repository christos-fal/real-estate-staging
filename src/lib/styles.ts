import { FurnishingStyle, RoomType } from "@/types";

export const FURNISHING_STYLES: FurnishingStyle[] = [
  {
    id: "modern-minimalist",
    name: "Modern Minimalist",
    description: "Clean lines, neutral tones, uncluttered spaces",
  },
  {
    id: "mid-century-modern",
    name: "Mid-Century Modern",
    description: "Retro-inspired, warm woods, organic shapes",
  },
  {
    id: "scandinavian",
    name: "Scandinavian",
    description: "Light colors, natural materials, cozy textiles",
  },
  {
    id: "industrial-loft",
    name: "Industrial Loft",
    description: "Exposed materials, metal accents, raw finishes",
  },
  {
    id: "luxury-contemporary",
    name: "Luxury Contemporary",
    description: "High-end finishes, rich textures, statement pieces",
  },
];

const STYLE_ROOM_PROMPTS: Record<string, Record<RoomType, string>> = {
  "modern-minimalist": {
    "living-room":
      "Stage with modern minimalist living room: a sleek low-profile sofa in neutral gray, geometric coffee table, statement floor lamp, minimal media console, a large abstract wall art piece, a tall fiddle leaf fig plant in a ceramic pot, sheer curtains on the windows, a textured area rug, a few decorative books and a candle on the coffee table, and recessed or track lighting overhead.",
    bedroom:
      "Stage with modern minimalist bedroom: a low platform bed with crisp white bedding and textured throw pillows, floating nightstands with modern table lamps, a large framed art print above the bed, a potted snake plant in the corner, blackout curtains, a soft area rug beside the bed, a small bench at the foot of the bed, and a pendant light overhead.",
    kitchen:
      "Stage with modern minimalist kitchen accessories: sleek bar stools with clean lines at the island, pendant lights over the counter, a ceramic fruit bowl, a small herb planter, a minimalist knife block, glass canisters, a cookbook stand, and a simple vase with fresh flowers on the counter.",
    office:
      "Stage with modern minimalist office: a sleek white desk, an ergonomic mesh chair, a modern desk lamp, floating wall shelves with a few books and a small sculpture, a large potted plant in the corner, a framed abstract print on the wall, a desk organizer, and soft ambient floor lamp.",
    "dining-room":
      "Stage with modern minimalist dining room: a clean-lined rectangular dining table in light wood, matching upholstered chairs, a modern pendant light fixture overhead, a simple centerpiece with candles, a large piece of wall art, a tall potted plant in the corner, a sideboard along one wall with decorative objects, and a textured area rug under the table.",
  },
  "mid-century-modern": {
    "living-room":
      "Stage with mid-century modern living room: a tufted sofa with tapered wooden legs in warm tones, a walnut coffee table with organic curves, an Eames-style lounge chair with ottoman, a Sputnik chandelier, a warm wood media credenza with a record player, colorful abstract art on the walls, a monstera plant in a woven basket, a geometric patterned area rug in mustard and teal, table lamps with ceramic bases, and floor-to-ceiling curtains.",
    bedroom:
      "Stage with mid-century modern bedroom: a walnut-frame bed with a tufted fabric headboard, tapered-leg nightstands with brass table lamps, a teak dresser with a round mirror above it, a cozy armchair in the corner with a throw blanket, abstract art prints on the walls, a rubber tree plant, a warm textured area rug, and a pendant light with a woven shade.",
    kitchen:
      "Stage with mid-century modern kitchen: wooden bar stools with splayed legs and leather seats, a retro pendant light in brass, warm wood cutting boards on display, ceramic canisters, potted herbs on the windowsill, a colorful fruit bowl, a vintage-style clock on the wall, and woven placemats on the counter.",
    office:
      "Stage with mid-century modern office: a walnut desk with tapered legs, a leather and wood desk chair, a teak bookshelf filled with books and decorative objects, a brass articulated desk lamp, a vintage globe, framed retro posters on the walls, a potted fern, and a colorful area rug.",
    "dining-room":
      "Stage with mid-century modern dining room: an oval walnut dining table, molded chairs in mixed warm colors, a Sputnik-style chandelier overhead, a teak credenza with decorative ceramics and a table lamp, abstract art on the walls, a large fiddle leaf fig plant, a woven area rug, and linen curtains on the windows.",
  },
  scandinavian: {
    "living-room":
      "Stage with Scandinavian living room: a light gray linen sofa with soft cushions and a chunky knit throw, a pale ash coffee table, a cozy sheepskin draped over an accent chair, multiple green plants in ceramic and woven pots, a gallery wall of simple framed prints, sheer linen curtains, a woven pendant light, a soft ivory area rug, candles and books on the coffee table, and a rattan side table.",
    bedroom:
      "Stage with Scandinavian bedroom: a light wood bed frame with white linen bedding and layered textured throws, woven rattan nightstands with ceramic table lamps, a sheepskin rug on the floor, a macrame wall hanging above the bed, trailing pothos plants on a shelf, simple pendant lights, sheer curtains, a knitted pouf in the corner, and a small gallery of botanical prints.",
    kitchen:
      "Stage with Scandinavian kitchen: light wood stools at the island, white ceramic dishes on open shelving, potted herbs and trailing ivy, woven storage baskets, a linen table runner, simple glass pendant lights, a wooden bread board, ceramic mugs on hooks, a small vase with wildflowers, and natural wood utensil holders.",
    office:
      "Stage with Scandinavian office: a light birch desk, a white and wood chair with a sheepskin draped over it, woven storage baskets on shelves, a ceramic table lamp, multiple green plants including a trailing pothos, simple botanical prints on the wall, a cozy knit throw on the chair, and soft natural light filtering through linen curtains.",
    "dining-room":
      "Stage with Scandinavian dining room: a light ash dining table, white and wood chairs with linen seat cushions, a woven rattan pendant lamp overhead, linen placemats, a candle centerpiece, a potted olive tree in the corner, a gallery wall of simple nature prints, a light wood sideboard with ceramics and plants, and a soft textured area rug.",
  },
  "industrial-loft": {
    "living-room":
      "Stage with industrial loft living room: a dark brown leather Chesterfield sofa, a reclaimed wood and iron pipe coffee table, a tall metal-frame bookshelf filled with books and vintage objects, Edison bulb floor lamp and pendant lights, exposed metal wall art, a large potted cactus and succulents, a distressed leather armchair, a dark Persian-style area rug, and heavy linen curtains.",
    bedroom:
      "Stage with industrial loft bedroom: a black metal-frame bed with dark charcoal bedding and plaid throw, reclaimed wood nightstands with Edison bulb table lamps, a metal and wood wardrobe rack with hanging clothes, large vintage-framed art or a mirror on the wall, a potted snake plant, a dark textured area rug, a metal bench at the foot, and cage-style pendant lights.",
    kitchen:
      "Stage with industrial loft kitchen: metal bar stools with reclaimed wood seats, a hanging pot rack with copper pots, exposed filament pendant lights in metal cages, cast iron cookware on display, raw wood floating shelves with mason jars and vintage tins, a chalkboard menu sign, potted herbs, and a butcher block cutting board.",
    office:
      "Stage with industrial loft office: a reclaimed wood and pipe desk, a vintage brown leather desk chair, a metal shelf unit with books and metal storage bins, an articulated metal desk lamp, vintage maps or blueprints framed on the wall, a large clock, an old typewriter as decor, a potted cactus, and a distressed area rug.",
    "dining-room":
      "Stage with industrial loft dining room: a large reclaimed wood table with heavy metal legs, mixed metal and leather dining chairs, a cage-style chandelier with Edison bulbs, metal wall sconces, vintage art and mirrors on the walls, a potted fiddle leaf fig, a raw wood sideboard with wine bottles and candles, and a dark weathered area rug.",
  },
  "luxury-contemporary": {
    "living-room":
      "Stage with luxury contemporary living room: a plush velvet sofa in deep navy or emerald, a marble-top coffee table with brushed gold legs, designer accent chairs in rich fabric, a crystal or sculptural chandelier, large-scale statement art on the walls, tall tropical plants in gold or marble planters, silk curtains with gold tiebacks, a luxurious thick-pile area rug, crystal table lamps, decorative coffee table books, and gold accent pieces.",
    bedroom:
      "Stage with luxury contemporary bedroom: an upholstered king bed with a tall tufted velvet headboard, mirrored or lacquered nightstands with crystal table lamps, a plush velvet bench at the foot, silk throw pillows and a cashmere throw, a large dramatic art piece above the bed, an orchid on the nightstand, a chandelier overhead, floor-to-ceiling silk curtains, and a thick luxurious area rug.",
    kitchen:
      "Stage with luxury contemporary kitchen: elegant upholstered bar stools with gold legs, a dramatic pendant light with crystal or gold accents, marble accessories on the counter, a designer fruit bowl, a wine rack or champagne bucket, an artful flower arrangement in a tall vase, gold cabinet hardware, and premium countertop accessories.",
    office:
      "Stage with luxury contemporary office: a glossy lacquer or marble-top desk with gold legs, a velvet executive chair, gold-framed shelving with curated books and art objects, a crystal desk lamp, leather desk accessories, a dramatic piece of wall art, an orchid plant, a plush area rug, and silk curtains framing the window.",
    "dining-room":
      "Stage with luxury contemporary dining room: an elegant marble-top dining table, velvet upholstered dining chairs with gold legs, a crystal or sculptural chandelier as the centerpiece, gold candleholders and a floral arrangement on the table, a lacquered sideboard with champagne glasses and decorative objects, large art on the walls, a tall potted plant, and premium floor-length curtains.",
  },
};

export function getStylePromptForRoom(
  styleId: string,
  roomType: RoomType
): string {
  return STYLE_ROOM_PROMPTS[styleId]?.[roomType] || "";
}
