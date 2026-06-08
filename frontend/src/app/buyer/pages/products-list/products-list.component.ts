import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BuyerService } from '../../services/buyer.service';
import { DatabaseService } from '../../../core/services/database.service';
import { Product } from '../../../core/models/product.model';
import { ProductCardComponent } from '../../components/product-card/product-card.component';

@Component({
  selector: 'app-buyer-products-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductCardComponent],
  templateUrl: './products-list.component.html'
})
export class ProductsListComponent implements OnInit {
  searchQuery = '';
  categoryName = '';

  // Filter States
  selectedCategories: Record<string, boolean> = {};
  selectedGenders: Record<string, boolean> = {};
  selectedPriceRange: string | null = null;
  sortKey: 'relevance' | 'low' | 'high' | 'rating' = 'relevance';

  // Infinite Scroll state
  visibleItemsCount = 24;

  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    const pos = (document.documentElement.scrollTop || document.body.scrollTop) + window.innerHeight;
    const max = document.documentElement.scrollHeight;
    if (pos >= max - 300) {
      this.visibleItemsCount += 12; // load 3 more rows (12 items)
    }
  }

  get infiniteProducts(): Product[] {
    const baseList = this.filteredProducts;
    if (baseList.length === 0) return [];

    const repeatedList: Product[] = [];
    let index = 0;
    while (repeatedList.length < this.visibleItemsCount) {
      const item = baseList[index % baseList.length];
      repeatedList.push({
        ...item,
        // Virtual unique ID to prevent key collisions in @for block
        id: typeof item.id === 'number' 
          ? item.id + (100000 * Math.floor(repeatedList.length / baseList.length))
          : `${item.id}-${Math.floor(repeatedList.length / baseList.length)}`
      });
      index++;
    }
    return repeatedList;
  }

  // Category Metadata Descriptions
  readonly categoryDescriptions: Record<string, { title: string, desc: string, breadcrumbs: string[] }> = {
    Sarees: {
      title: 'Georgette Sarees',
      desc: 'Tired of draping those heavy, silk sarees? Well, silk may be the queen of fabrics but georgette pieces work just as marvelously when it comes to making chic ethnic style statements. They are trendy, glamorous, available in myriad colors and designs, and the best part is that you will find them lightweight and easy to manage. When you can have both style and comfort, what\'s not to love? So, think no further and get your hands on stunning pure georgette sarees online on Meesho that will serve you well for years.',
      breadcrumbs: ['Home', 'Women', 'Women Ethnic Wear', 'Sarees', 'Georgette Sarees']
    },
    Kurtis: {
      title: 'Designer Kurtis & Kurti Sets',
      desc: 'Explore the latest collection of trendy Kurtis online at Meesho. Crafted from fabrics like cotton, rayon, and georgette, our kurtis offer the perfect blend of comfort and style. Whether you are looking for casual daily wear, office wear, or elegant festive kurtas, discover thousands of designs at the lowest prices.',
      breadcrumbs: ['Home', 'Women', 'Women Ethnic Wear', 'Kurtas & Kurtis']
    },
    Jewellery: {
      title: 'Fashion Jewellery & Accessory Sets',
      desc: 'Adorn yourself with stunning necklaces, earrings, bangles, and rings from Meesho\'s curated jewellery collection. From traditional temple jewellery and gold-plated sets to modern silver ornaments and fashion accessories, find high-quality pieces to complete every look.',
      breadcrumbs: ['Home', 'Women', 'Jewellery & Accessories', 'Fashion Jewellery']
    },
    Home: {
      title: 'Home Decor & Kitchen Utilities',
      desc: 'Transform your living space with Meesho\'s wide range of home decor, kitchenware, bedsheets, curtains, and organization utilities. Discover affordable and high-quality home essentials that combine style, function, and everyday convenience.',
      breadcrumbs: ['Home', 'Home & Kitchen', 'Home Furnishing', 'Decor']
    },
    Beauty: {
      title: 'Beauty, Makeup & Personal Care',
      desc: 'Discover premium makeup, skincare, hair care, and wellness essentials online on Meesho. Enhance your beauty routine with cosmetics, lipsticks, foundations, and personal hygiene products sourced from trusted suppliers.',
      breadcrumbs: ['Home', 'Beauty & Health', 'Makeup & Cosmetics']
    },
    Footwear: {
      title: 'Trendy Men & Women Footwear',
      desc: 'Step out in style with Meesho\'s extensive collection of shoes, flats, heels, sandals, and sports footwear. Designed for maximum comfort, durability, and modern aesthetics, browse through a variety of styles for all occasions.',
      breadcrumbs: ['Home', 'Bags & Footwear', 'Footwear Catalog']
    },
    Kids: {
      title: 'Kids Fashion & Toy Collections',
      desc: 'Shop clothing, interactive toys, school bags, and baby care accessories for kids of all ages. Enjoy premium fabric comfort for your little ones and educational games that spark imagination and learning.',
      breadcrumbs: ['Home', 'Kids & Toys', 'Kids Collections']
    }
  };

  constructor(
    public buyerService: BuyerService,
    private readonly route: ActivatedRoute,
    private readonly db: DatabaseService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.searchQuery = params['search'] || '';
      this.categoryName = params['category'] || '';

      // Initialize filter check states
      this.selectedCategories = {};
      this.selectedGenders = {};
      this.selectedPriceRange = null;

      if (this.categoryName) {
        this.selectedCategories[this.categoryName] = true;
      }
      this.buyerService.triggerLoading(400);
    });
  }

  get pageTitle(): string {
    if (this.categoryName) {
      return this.categoryDescriptions[this.categoryName]?.title || `${this.categoryName} Collection`;
    }
    if (this.searchQuery) {
      return `Search Results for "${this.searchQuery}"`;
    }
    return 'All Products';
  }

  get pageDescription(): string {
    if (this.categoryName) {
      return this.categoryDescriptions[this.categoryName]?.desc || `Explore premium items in our ${this.categoryName} category collection. Lowest prices and easy returns guaranteed.`;
    }
    return `Showing top results matching your query "${this.searchQuery}". Browse, compare, and order with Cash on Delivery and Free Returns.`;
  }

  get breadcrumbs(): string[] {
    if (this.categoryName && this.categoryDescriptions[this.categoryName]) {
      return this.categoryDescriptions[this.categoryName].breadcrumbs;
    }
    if (this.searchQuery) {
      return ['Home', 'Search', this.searchQuery];
    }
    return ['Home', 'Products', 'All'];
  }

  get filteredProducts(): Product[] {
    let list = this.db.getProducts().filter(p => p.approvalStatus === 'Approved');

    // 1. Filter by global query param constraints (search or category if no interactive checks are active)
    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.supplier && p.supplier.toLowerCase().includes(q))
      );
    }

    // 2. Interactive Category Filter Checkboxes
    const activeCategories = Object.keys(this.selectedCategories).filter(k => this.selectedCategories[k]);
    if (activeCategories.length > 0) {
      list = list.filter(p => activeCategories.includes(p.category));
    }

    // 3. Interactive Gender Filter Checkboxes
    const activeGenders = Object.keys(this.selectedGenders).filter(k => this.selectedGenders[k]);
    if (activeGenders.length > 0) {
      list = list.filter(p => {
        const name = p.name.toLowerCase();
        const desc = (p.description || '').toLowerCase();
        return activeGenders.some(gender => {
          const g = gender.toLowerCase();
          if (g === 'women') return name.includes('women') || name.includes('saree') || name.includes('kurti') || desc.includes('women') || desc.includes('girl');
          if (g === 'men') return name.includes('men') && !name.includes('women');
          if (g === 'kids') return name.includes('kid') || name.includes('baby') || name.includes('toy');
          return false;
        });
      });
    }

    // 4. Interactive Price Range Filter
    if (this.selectedPriceRange) {
      if (this.selectedPriceRange === 'under200') {
        list = list.filter(p => p.price < 200);
      } else if (this.selectedPriceRange === '200to500') {
        list = list.filter(p => p.price >= 200 && p.price <= 500);
      } else if (this.selectedPriceRange === 'above500') {
        list = list.filter(p => p.price > 500);
      }
    }

    // 5. Sorting
    return [...list].sort((a, b) => {
      if (this.sortKey === 'low') return a.price - b.price;
      if (this.sortKey === 'high') return b.price - a.price;
      if (this.sortKey === 'rating') return (b.rating || 0) - (a.rating || 0);
      return (b.orders || 0) - (a.orders || 0); // relevance
    });
  }

  get availableCategoriesWithCounts(): { name: string, count: number }[] {
    const list = this.db.getProducts().filter(p => p.approvalStatus === 'Approved');
    const counts: Record<string, number> = {};
    list.forEach(p => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return Object.keys(counts).map(k => ({ name: k, count: counts[k] }));
  }

  toggleCategoryFilter(catName: string): void {
    this.selectedCategories[catName] = !this.selectedCategories[catName];
  }

  toggleGenderFilter(gender: string): void {
    this.selectedGenders[gender] = !this.selectedGenders[gender];
  }

  clearAllFilters(): void {
    this.selectedCategories = {};
    this.selectedGenders = {};
    this.selectedPriceRange = null;
    this.sortKey = 'relevance';
  }
}
