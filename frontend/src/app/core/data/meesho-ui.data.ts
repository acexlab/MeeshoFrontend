export interface MenuColumn {
  title: string;
  items: string[];
}

export interface ProductTile {
  name: string;
  price: string;
  rating: string;
  reviews: string;
  image: string;
  note?: string;
}

export const navItems = [
  'Popular',
  'Kurti, Saree & Lehenga',
  'Women Western',
  'Lingerie',
  'Men',
  'Kids & Toys',
  'Home & Kitchen',
  'Beauty & Health',
  'Jewellery & Accessories',
  'Bags & Footwear',
  'Electronics',
  'Watches',
  'Grocery',
  'Sports & Fitness',
  'Pet Supplies',
  'Books & Stationery',
  'Automotive',
  'Furniture',
  'Appliances',
  'Festive Store',
];

export const popularMenu: MenuColumn[] = [
  {
    title: 'Featured On Meesho',
    items: ['Smartphones', 'Top Brands', 'Shimla Apples'],
  },
  {
    title: 'All Popular',
    items: [
      'Jewellery',
      'Men Fashion',
      'Kids',
      'Footwear',
      'Beauty & Personal Care',
      'Grocery',
      'Electronics',
      'Innerwear & Nightwear',
      'Kitchen & Appliances',
      'Bags & Luggage',
      'Healthcare',
      'Stationery & Office Supplies',
      'Bike & Car',
      'Furniture',
    ],
  },
];

export const ethnicMenu: MenuColumn[] = [
  { title: 'Sarees', items: ['All Sarees', 'Georgette Sarees', 'Chiffon Sarees', 'Cotton Sarees', 'Net Sarees', 'Silk Sarees', 'New Collection', 'Bridal Sarees'] },
  { title: 'Kurtis', items: ['All Kurtis', 'Anarkali Kurtis', 'Rayon Kurtis', 'Cotton Kurtis', 'Straight Kurtis', 'Long Kurtis'] },
  { title: 'Kurta Sets', items: ['All Kurta Sets', 'Kurta Palazzo Sets', 'Kurta Pant Sets', 'Sharara Sets', 'Anarkali Kurta Sets', 'Cotton Kurta Sets'] },
  { title: 'Dupatta Sets', items: ['All Dupatta Sets', 'Cotton Sets', 'Rayon Sets'] },
  { title: 'Suits & Dress Material', items: ['All Dress Materials', 'Pakistani Dress Materials', 'Cotton Dress Materials', 'Patiala Dress Materials', 'Banarasi Dress Materials', 'Party Wear Dress Materials'] },
  { title: 'Lehengas', items: ['All Lehengas', 'Shoppers Favourite', 'Trending Lehengas'] },
  { title: 'Blouses', items: ['All Blouses', 'Shoppers Favourite', 'Trending Blouses'] },
  { title: 'Gowns', items: ['All Gowns', 'Shoppers Favourite', 'Trending Gowns'] },
  { title: 'Other Ethnic Wear', items: ['Ethnic Skirts & Bottomwear', 'Ethnic Jackets & Shrugs', 'Islamic Fashion', 'Petticoats', 'Blouse Pieces', 'Dupattas'] },
];

export const westernMenu: MenuColumn[] = [
  { title: 'Topwear', items: ['All Topwear', 'Tops & Tunics', 'Dresses', 'T-shirts', 'Gowns', 'Tops & Bottom Sets', 'Shirts', 'Jumpsuits', 'New Trends'] },
  { title: 'Bottom Wear', items: ['All Bottomwear', 'Jeans & Jeggings', 'Palazzos', 'Trousers & Pants', 'Leggings', 'Shorts & Skirts'] },
  { title: 'Winterwear', items: ['Jackets', 'Sweatshirts', 'Sweaters', 'Capes, Shrug & Ponchos', 'Coats', 'Blazers & Waistcoats'] },
  { title: 'Plus Size', items: ['Plus Size - Dresses & Gowns', 'Plus Size - Tops & Tees', 'Plus size - Bottomwear'] },
];

export const menMenu: MenuColumn[] = [
  { title: 'Top Wear', items: ['Summer T-Shirts', 'Shirts', 'T-Shirts Combos'] },
  { title: 'Bottom Wear', items: ['Jeans', 'Cargos/Trousers', 'Dhotis/Lungis'] },
  { title: 'Ethnic Wear', items: ['Kurtas', 'Kurta Sets', 'Nehru Jacket'] },
  { title: 'Innerwear', items: ['Vests', 'Briefs', 'Boxers'] },
  { title: 'Sports Wear', items: ['Trackpants', 'Tracksuits', 'Gym Tshirts'] },
  { title: 'Night Wear', items: ['Pyjamas', 'Night Shorts', 'Nightsuits'] },
  { title: 'Winter Wear', items: ['Shrugs', 'Jackets', 'Sweatshirts'] },
  { title: 'Combo Store', items: ['Rakhi Specials', 'Shirts Combo', 'Innerwear Combo'] },
  { title: 'Accessories', items: ['All Accessories', 'Watches', 'Wallets', 'Jewellery', 'Sunglasses & Spectacle Frames', 'Belts'] },
  { title: 'Footwear', items: ['Men Footwear', 'Men Casual Shoes', 'Men Sports Shoes', 'Men Flip Flops and Sandals', 'Men Formal Shoes', 'Loafers'] },
];

export const categories = [
  ['Ethnic Wear', 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=300&q=80'],
  ['Western Dresses', 'https://images.unsplash.com/photo-1551803091-e20673f15770?auto=format&fit=crop&w=300&q=80'],
  ['Menswear', 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=300&q=80'],
  ['Footwear', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=300&q=80'],
  ['Home Decor', 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=300&q=80'],
  ['Beauty', 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=300&q=80'],
  ['Accessories', 'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&fit=crop&w=300&q=80'],
  ['Grocery', 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80'],
];

export const products: ProductTile[] = [
  { name: 'Stylish Graceful Women Tshirts', price: '₹313', rating: '4.2', reviews: '1038 Reviews', image: 'https://images.unsplash.com/photo-1618354691438-25bc04584c23?auto=format&fit=crop&w=500&q=80', note: '+4 More' },
  { name: 'Classic Latest Women Tshirts', price: '₹201', rating: '4.2', reviews: '4288 Reviews', image: 'https://images.unsplash.com/photo-1618244972963-dbee1a7edc95?auto=format&fit=crop&w=500&q=80' },
  { name: 'Polyester Women Raincoats', price: '₹347', rating: '4.3', reviews: '142 Reviews', image: 'https://images.unsplash.com/photo-1622445275463-afa2ab738c34?auto=format&fit=crop&w=500&q=80' },
  { name: 'Polyester Women Raincoats', price: '₹319', rating: '4.3', reviews: '54 Reviews', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=500&q=80', note: '+3 More' },
  { name: 'Stylish Latest Women Tshirts', price: '₹280', rating: '4.1', reviews: '985 Reviews', image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=500&q=80' },
  { name: 'Graceful Kitchen Napkins', price: '₹82', rating: '4.3', reviews: '1451 Reviews', image: 'https://images.unsplash.com/photo-1600369672770-985fd30004eb?auto=format&fit=crop&w=500&q=80', note: '+1 More' },
  { name: 'Useful Kitchen Napkins', price: '₹150', rating: '4.5', reviews: '68 Reviews', image: 'https://images.unsplash.com/photo-1601758124510-52d02ddb7cbd?auto=format&fit=crop&w=500&q=80' },
  { name: 'Pretty Retro Women Tshirts', price: '₹310', rating: '4.2', reviews: '2510 Reviews', image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=500&q=80' },
  { name: 'Hand & Face Towels', price: '₹197', rating: '4.3', reviews: '254 Reviews', image: 'https://images.unsplash.com/photo-1631889993959-41b4e9c6e3c5?auto=format&fit=crop&w=500&q=80', note: '+1 More' },
  { name: 'Comfy Designer Men Activewear', price: '₹505', rating: '4.0', reviews: '40 Reviews', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=500&q=80' },
  { name: 'Face Wash for Men', price: '₹211', rating: '4.1', reviews: '260338 Ratings', image: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=500&q=80' },
  { name: 'Unique Skin Care Combo', price: '₹143', rating: '4.4', reviews: '742 Reviews', image: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&w=500&q=80' },
];

export const filterGroups = [
  'Category',
  'Gender',
  'Color',
  'Fabric',
  'Size',
  'Price',
  'Rating',
  'Occassion',
  'Combo',
  'Discount',
  'Meesho Gold',
  'Meesho Mall',
  'Fit/ Shape',
  'Material',
  'Bottom Length',
  'Print Or Pattern Type',
  'Ornamentation',
];

export const footerLinks = [
  {
    title: 'Baby',
    links: ['Baby Blanket', 'Baby Hanging Cradle', 'Baby Pillows', 'Baby Sleeping Bag', 'Baby Towels'],
  },
  {
    title: 'Electronics & Accessories',
    links: ['Android Smart Watches', 'Bluetooth Earphones', 'Bluetooth Speakers', 'Car Mobile Holders', 'CCTV Cameras', 'Data Cables', 'Digital Photo Frames', 'Dongle', 'Earphones', 'Fast Charging Power Banks', 'Headphones', 'Keyboard', 'Laptop Accessories', 'Laptop Bags', 'Memory Cards', 'Microphone', 'Mobile Chargers', 'Mouse', 'Pen Drives', 'Speakers', 'Spy Cameras', 'VR Box', 'Diwali Lightings'],
  },
  {
    title: 'Home & Kitchen',
    links: ['Aprons', 'Choppers', 'Chopping Boards', 'Cookers', 'Cutlery', 'Food Processors', 'Food Strainers', 'Funnels', 'Graters', 'Hand Blender', 'Ice Cube Trays', 'Jars & Container', 'Juicer', 'Kitchen Gloves', 'Kitchen Mat', 'Kitchen Scissors', 'Knives', 'Lunch Boxes', 'Mashers', 'Measuring Cups', 'Mixer Grinder', 'Napkins', 'Roti Maker', 'Spice Racks', 'Table Cover', 'Thermos & Flasks', 'Toaster', 'Tongs', 'Water Bottles'],
  },
  {
    title: 'Women Western Wear',
    links: ['Ankle Length Leggings', 'Black Camisoles', 'Black Jeggings', 'Body shapers', 'Capris', 'Chikankari Palazzos', 'Cotton Bathrobes', 'Denim Women Shorts', 'Designer Gown', 'Fancy Ladies Sweater', 'Flared Jeans', 'Jacket Dresses', 'Kaftans', 'Lace Lingerie Sets', 'Long Tops Women', 'Maternity Wear', 'Pencil Skirts', 'Printed Leggings', 'Push Up Bra', 'Short Night Dress', 'Shrugs', 'Satin Night Suit', 'Swimwear', 'Tights', 'Tshirt Dresses', 'Women Frocks', 'Women Jackets', 'Women Pyjamas', 'Women Sweatshirts', 'Women Trousers'],
  },
];
