export const CATEGORIES = ["Social Media", "Thumbnails", "Music", "Corporate", "Logos"] as const;
export type Category = (typeof CATEGORIES)[number];

export interface WorkItem {
  title: string;
  client: string;
  category: Category;
  featured: boolean;
  year?: string;
  description?: string;
  card?: boolean;
  image: string;
  size: [number, number];
  alt?: string;
  rawUrl?: string;
  thumb?: string;
  full?: string;
  lqip?: string;
  tint?: [string, string, string, string];
}

export interface BrandLogo {
  name: string;
  src: string;
  scale?: number;
  up?: number;
}

export interface ClientEntry {
  name: string;
  category: string;
}

const isSmallScreen = typeof matchMedia === "function" && matchMedia("(max-width: 900px)").matches;
export const THUMB_QUERY = `w=${isSmallScreen ? 540 : 720}&q=78&fm=webp&fit=max`;
export const FULL_QUERY = `w=${isSmallScreen ? 1290 : 1800}&q=80&fm=webp&fit=max`;

const INITIAL_WORKS: WorkItem[] = [
  {
    "title": "24H À L'ÎLE MAURICE",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "YouTube video assets for content creator Zack Nani’s 24-hour trip to Mauritius, designed to capture the island’s vibrant atmosphere and tropical feel.",
    "image": "zack-nani-24h-a-l-ile-maurice-cover",
    "size": [
      3840,
      2160
    ],
    "alt": "Title in white and green over dark palm trees: 24h avec Clem qui court à l'Île Maurice.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/d9576efdaae400c0c4610ffd6d2456d3541c3714-3840x2160.jpg",
    "tint": [
      "#151f1b",
      "#172520",
      "#212c2e",
      "#222821"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAQDBQYH/8QAIhAAAgICAQMFAAAAAAAAAAAAAQIAAwQREgUhIgYTMUJh/8QAFgEBAQEAAAAAAAAAAAAAAAAAAwAC/8QAGxEAAgEFAAAAAAAAAAAAAAAAAAIRARITIVH/2gAMAwEAAhEDEQA/AOC4HRxcC5zKKEI3p2lpZ6Zx1XnT1nCYAfDPrvM+e+QQfyRFRztXXjrepMu5BkYzQmNkvT7qW8fsh2DCI1IvAeIhCyV6bsU//9k="
  },
  {
    "title": "24H À L'ÎLE MAURICE",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "YouTube video assets for content creator Zack Nani’s 24-hour trip to Mauritius, designed to capture the island’s vibrant atmosphere and tropical feel.",
    "card": false,
    "image": "zack-nani-24h-a-l-ile-maurice-1",
    "size": [
      3840,
      2160
    ],
    "alt": "A man in a pink shirt sitting on a wicker sofa stroking a large dog, captioned Arrivée chez Clem qui court.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/6349e9f6f144f53d42b35ed7c85f9713df47bdab-3840x2160.jpg",
    "tint": [
      "#151f1b",
      "#172520",
      "#212c2e",
      "#222821"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAUHBP/EACMQAAIBBAEDBQAAAAAAAAAAAAECAwAEBREhEiIxBhNRYYH/xAAXAQADAQAAAAAAAAAAAAAAAAABAgQF/8QAHBEAAgICAwAAAAAAAAAAAAAAAREAAwIhI0FR/9oADAMBAAIRAxEAPwBpf50XHpyG6AeFTIrJ27b6OqZQ5KCW9jae3DzGMSdfXrf5UbzWRvEytlElxIIy/K74rZa5G7TKKFnYAcDx4rMpdmAzGpfcsOIhruXVMzBcKH9phrt4oqZWOTvBCQJ20GPxRRFQW4q8n//Z"
  },
  {
    "title": "24H À L'ÎLE MAURICE",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "YouTube video assets for content creator Zack Nani’s 24-hour trip to Mauritius, designed to capture the island’s vibrant atmosphere and tropical feel.",
    "card": false,
    "image": "zack-nani-24h-a-l-ile-maurice-2",
    "size": [
      3840,
      2160
    ],
    "alt": "A man in pink sunglasses leaning on a car door among tropical plants, captioned Clem qui court.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/5d888ec258a989b3724f63abb7a7788e7762ca8d-3840x2160.jpg",
    "tint": [
      "#b6987a",
      "#b6a882",
      "#7c6042",
      "#897357"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAYIB//EACQQAAEDAgYCAwAAAAAAAAAAAAECAwQABQYREiExQQdRIjJh/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAME/8QAHBEAAgMAAwEAAAAAAAAAAAAAAREAAgMSISJB/9oADAMBAAIRAxEAPwBag3G/40t8e7zExERkOalLU8NZA/D1TG1ji62Ccpm2x0tNffbfUD3U7WiXIabLbbziWzykK249U6XKdKGGcPZPrBKlZnPfn3Ub4hgn7Fy8/PSlEW/ylOYiITMYcW8fkTpPdFZKxerimO0BLcyCRzvRSuCC5GZhuZ//2Q=="
  },
  {
    "title": "ADIDAS VERSUS",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2023",
    "description": "Art direction for Versus by Zack Nani, a studio show produced to promote the brand Adidas Rugby.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "image": "zack-nani-adidas-versus-cover",
    "size": [
      1920,
      1080
    ],
    "alt": "Versus title in white script on blue sky and clouds, for Adidas rugby.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/c0260d701162a6c59367ac47b037832b03ec6de9-1920x1080.jpg",
    "tint": [
      "#3f9eea",
      "#62acee",
      "#84bff4",
      "#68b0f2"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAUGBAf/xAAgEAACAQQDAAMAAAAAAAAAAAABAgMABBEhBRIxQWGR/8QAFgEBAQEAAAAAAAAAAAAAAAAABgID/8QAHBEAAgICAwAAAAAAAAAAAAAAAQMAESExBBRB/9oADAMBAAIRAxEAPwBnb8fcGRZ5wYSNqOuB+U7lnvbzjBYRvGIdZwMVc8mqsJEZVKhGwCPNVzkgKwC6H1TBTuxkjUIsQOPgHczGK6syYUYED5BoqiljSPoqIoHUHzNFaB15qQVV7P/Z"
  },
  {
    "title": "ADIDAS VERSUS",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": true,
    "year": "2023",
    "description": "Art direction for Versus by Zack Nani, a studio show produced to promote the brand Adidas Rugby.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "zack-nani-adidas-versus-1",
    "size": [
      1920,
      1080
    ],
    "alt": "Versus stream screen on blue sky with a 10:00 countdown and Adidas logo.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/7471ebbf042945e35257962f9dbb634e4466abda-1920x1080.jpg",
    "tint": [
      "#3f9eea",
      "#62acee",
      "#85bff4",
      "#68b1f2"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAUGBAf/xAAhEAACAgICAQUAAAAAAAAAAAABAgADBBEFIRIiMUFhkf/EABYBAQEBAAAAAAAAAAAAAAAAAAYCA//EABwRAAEEAwEAAAAAAAAAAAAAAAEAAxEhBBMxFP/aAAwDAQACEQMRAD8AZ0YGQ1q35ANRHa+nQ/I7uvzszjBgVvWKet6Gpc8kquLEZVKhW0CPqc6fpgB0Iwae9FkcRFxgY9A9WY1ZWGTSjAgfIMJQXVpWVVFUDxB9twmgdm4UaoqV/9k="
  },
  {
    "title": "ADIDAS VERSUS",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2023",
    "description": "Art direction for Versus by Zack Nani, a studio show produced to promote the brand Adidas Rugby.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "zack-nani-adidas-versus-2",
    "size": [
      2851,
      1152
    ],
    "alt": "Versus title on a stadium image framed by blue sky panels.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/de5c6acac58f9658bff111b1b72ba04c0458f309-2851x1152.png",
    "tint": [
      "#40a0eb",
      "#49a5ec",
      "#75a7d4",
      "#5e98cc"
    ],
    "lqip": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAICAYAAAD5nd/tAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAChklEQVQokSXM60tTcRjA8f0BQQqJUDKTboYlaokhhSlZmkaK2FITC+1ioTk0ggRBKoTlbV7m7KRrOXXaLmrm5KxTrRsGWeC7gtTEdM/Z7+zsLG/V+Z0nqhffN58XX1XpqEhr2DWomQxy+xjiCdX7yaYmLw1vXVJSzDxeGvWj7lUQ+z6t4b03QTxmBgzTLSghuiUa0kRA3eZj84YDbi27Dg0vV2RVLMPTI5YApFkEboeBeMI7RLJFz/8b7jIsY1IPYNaAD8/aBcwc8OFfC21cVDY3e2lIqwBhLTwbbfS5ky0SZA76ZVVEm5duNwoQ1clz6nbiURtEEtXJ071dy0oCA5jIAB5kAA8wgPH3AWO6AaO7QNlpJFTdFYCtbQIb0c67I40iRHaCrIrr5mmyWYJ4hnBx3T5PUm+AHDYJ9ESfTzkzLGChzY95QwLmWglqHgtY7BDxvENU8m1BetQShP0Gno018u5EkwSx3T5ZldUv0HzbKmisAnfN6fXUPguSm+wPWu0KKNqJAJaPiXjBIWKpU8TK8QBWT0ioHZeUyyMSLRjk4bRpls18BO5s6ypkWURZdWVMokXOdbhoI1yz64vH8m6B9H/w04fTK0rL21W8+iSImiEJC4YlLLH/r8hKlELzHC3rmYbqvvds5Si4i5wboLFKskr3eo1WTP6EQvMsV3K336NttpDbfS9o++RnRf/8O1bYFzGn9xueejCPub3zmMN8xZPNU0pG7QDNvt4IJXUd7J2nc+4b3C8otgdllenjBm2a+g1FzAy3O6vcsyc1n6Scq6HF9SalyuDCMr0LM+pHMLXWjsfrHJh+y4rJZQ1KdJqGbos5BAnp+WyDY8bdMS1DlWtF/gMccbQREZ31jgAAAABJRU5ErkJggg=="
  },
  {
    "title": "ADIDAS VERSUS",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2023",
    "description": "Art direction for Versus by Zack Nani, a studio show produced to promote the brand Adidas Rugby.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "zack-nani-adidas-versus-3",
    "size": [
      1920,
      1080
    ],
    "alt": "Blue sky stream layout for Versus with three empty white video windows.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/e69cbb565996be2441170ed119f3f6394fc4e28b-1920x1080.jpg",
    "tint": [
      "#82c2f2",
      "#9acaf4",
      "#b0d6f8",
      "#c9e4fb"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAYCAwQH/8QAIxAAAgEEAQMFAAAAAAAAAAAAAQIDAAQFEQYHEiExMlFigf/EABUBAQEAAAAAAAAAAAAAAAAAAAQG/8QAHxEAAQMDBQAAAAAAAAAAAAAAAQADEQIEExIhQnGB/9oADAMBAAIRAxEAPwDtuO6fccubCCaSyAeRAxAY+tXN0845G6dlkTv7mk5sheLAe25mHavjTEaqHHsle3GViSa6mdPguaoSxcwaspgdqfDtqCKcQnxOVxwzHxuFtQ0MevbvfmitCyuVG3Y/tFEDrw21pZbZPFf/2Q=="
  },
  {
    "title": "ADIDAS VERSUS",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2023",
    "description": "Art direction for Versus by Zack Nani, a studio show produced to promote the brand Adidas Rugby.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "zack-nani-adidas-versus-4",
    "size": [
      1920,
      1080
    ],
    "alt": "Blue sky screen reading Manche 1 between two rugby balls.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/a124848161d99f464c15428ae45c09643560e6f6-1920x1080.jpg",
    "tint": [
      "#449bde",
      "#2f93e0",
      "#77b0e6",
      "#accdee"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAgMAAAAAAAAAAAAAAAAAAAYEBQf/xAAkEAACAQQBAgcAAAAAAAAAAAABAgMABAUREiFBBgcTFTEyUv/EABUBAQEAAAAAAAAAAAAAAAAAAAUG/8QAGREBAAMBAQAAAAAAAAAAAAAAAQACAwQF/9oADAMBAAIRAxEAPwC2zmCsvciloRaw9vU61DHhtHbhDfQySH6qFPU0yZVRJIeY5aOhumXHY+1ihtJI4EWT55d91XnTfHOoqsknjz20sgEXMb5cs9qrXakyn8trVFakyKwQkdSo70URb0OpVLRavncoA0n/2Q=="
  },
  {
    "title": "ADIDAS VERSUS",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2023",
    "description": "Art direction for Versus by Zack Nani, a studio show produced to promote the brand Adidas Rugby.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "zack-nani-adidas-versus-5",
    "size": [
      1080,
      1350
    ],
    "alt": "Versus poster: a man pointing at the camera with six people behind him, Thursday 19 October at 21:00.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/efc508b6a8c8be35d74d3f73b05b0396036c857e-1080x1350.jpg",
    "tint": [
      "#548cd1",
      "#7e98c3",
      "#8294b4",
      "#8c9fbe"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAAUHBgMI/8QAKBAAAgEDAgUDBQAAAAAAAAAAAQMCAAQFESEGEzJRYQc0chIUJEJx/8QAFgEBAQEAAAAAAAAAAAAAAAAAAwQF/8QAHxEAAgEEAwEBAAAAAAAAAAAAAQIAAwURIRIicTJB/9oADAMBAAIRAxEAPwBzYytXrAeFqB3EIbDWm2NvcUWshaXyuaraQjPcHzUdtMjzLyL8hK7Ql0TNJ1BBHjtTXD49eUWGW7bezeuUmEHqaPNb9a8s+0TXsy6FoVNO+/JXTeWbZExvFzIOktZjY9qK808RZS5wmVdaRZBn7mUCdye/mip1uuR8xmt+DjlL1xLwPbZKwTYDGxslqlqtizqQO1csZ6cWCWw/IuOZ0mUZaECq/mvZJ+VZuPv4fOnonKEU+o/QIFUdgX7GKo+muGREQ+yTdnTdr4/VIn+0VvodNFRjiNcRKCWO8mf/2Q=="
  },
  {
    "title": "ADIDAS VERSUS",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2023",
    "description": "Art direction for Versus by Zack Nani, a studio show produced to promote the brand Adidas Rugby.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "zack-nani-adidas-versus-6",
    "size": [
      750,
      1334
    ],
    "alt": "Narrow vertical version of the Versus poster on blue sky.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/13ba6e8f1350d1ed7c255a3df494449aa2bc13fd-750x1334.jpg",
    "tint": [
      "#4989d4",
      "#6b91c9",
      "#869fc7",
      "#829fca"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAkABQDASIAAhEBAxEB/8QAGgABAAIDAQAAAAAAAAAAAAAAAAMGBQcIBP/EACgQAAICAgEDAwMFAAAAAAAAAAECAwQAEQUGEiETMVEUFSIXI1Jx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAQG/8QAJBEAAQQBAgYDAAAAAAAAAAAAAQACAxEEEiEFFBUxQaFxkfD/2gAMAwEAAhEDEQA/AMrVr13jk+giFRGGm23cSPjPdBxRTfa4IA3/AHlNi5ytDZ9GMyuV99DWslo9T3atgPeSFq8rlYfTfyoH8stJuK4zDTZL9+1MQcMyXCzH++FsSFbEcSqlhlXXgA4zX36jQCSRZaxGmIX9z3GMH1DHO+ofSVyU420lVzm+A5vpXi6/JWUnCy/hYEjD8XPxjp/mK1UGK7WhlgILF5BtlOvfNn3678hT+38qGlieTuKyHxv5yVOj+OjhZo61aTQHaD7Ng48SGFhjyN3eO6VJlyyvD8fZvnsuc+r0+s5p5uPiRYGRddhIBP8AuM62odG8IKkfr1asTkb7ewYwXKxjbV6SzkucbpWazxlSShJK8Klx5B+Mwel9augRQpceAMYxcLiQbRZABVKKzdmexISR4YgeMYxjGtFBHJNr/9k="
  },
  {
    "title": "EN TERRASSE",
    "client": "YASS ENCORE",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for En Terrasse, a show on Twitch hosted by streamer Yass Encore. \n\nDeliverables included a waiting screen and reusable promotional visuals to promote episodes throughout the year.",
    "image": "yass-encore-en-terrasse-cover",
    "size": [
      1920,
      1080
    ],
    "alt": "En Terrasse title on a green background with a smiling coffee cup mascot.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/85561657ed752b47a351c29458136330ab57c9c7-1920x1080.jpg",
    "tint": [
      "#5daf84",
      "#54ae81",
      "#53ae81",
      "#57a079"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAECBP/EACIQAAEEAQQCAwAAAAAAAAAAAAEAAgMEEQUSEzEVQSNxkf/EABUBAQEAAAAAAAAAAAAAAAAAAAMG/8QAHhEAAgEDBQAAAAAAAAAAAAAAAAEDAiExBRITUeH/2gAMAwEAAhEDEQA/AM1Zgv37Mct4wFrzgl2MqpNO25PkXgD2HgqtQoVjdmPEM7z7KbaNbaPiH6UKIOTc3cNEmkFR4fYfnkPbvpCduNjZA1rQAGjoIQuu+Cug0FOOl8jx16f/2Q=="
  },
  {
    "title": "EN TERRASSE",
    "client": "YASS ENCORE",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for En Terrasse, a show on Twitch hosted by streamer Yass Encore. \n\nDeliverables included a waiting screen and reusable promotional visuals to promote episodes throughout the year.",
    "card": false,
    "image": "yass-encore-en-terrasse-1",
    "size": [
      1920,
      1080
    ],
    "alt": "En Terrasse stream screen: a bearded man in a cap beside the title and a 10:00 countdown.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/003fa61b4b6abe9fd3d1308e6fb2ceeb7188806a-1920x1080.jpg",
    "tint": [
      "#93aa8d",
      "#63b588",
      "#a3c8ba",
      "#5ca77e"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAIFB//EAB8QAAICAgMAAwAAAAAAAAAAAAECAwQAEQUSIRMiYf/EABYBAQEBAAAAAAAAAAAAAAAAAAMFBv/EACARAAEDAwUBAAAAAAAAAAAAAAEAAhEDBTEEEhNBkeH/2gAMAwEAAhEDEQA/ALXPcRLTnjtcnWtI8UX1kRz1X3JUlGGWJJYLFgp12T7m2QKLVG1HYAkQqQQw3mKPGqM8adlQMQFDHWt4b6ewxKzt2JAYOojxJxrkRSfDYlZO50SfwYYs0McfQIoUdd+YYBeJVDT2F9Sk1/JkA4+r/9k="
  },
  {
    "title": "EN TERRASSE",
    "client": "YASS ENCORE",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for En Terrasse, a show on Twitch hosted by streamer Yass Encore. \n\nDeliverables included a waiting screen and reusable promotional visuals to promote episodes throughout the year.",
    "card": false,
    "image": "yass-encore-en-terrasse-2",
    "size": [
      1080,
      1350
    ],
    "alt": "En Terrasse poster: three men on green, Thursday 15 October at 14:00.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/5630cb28faf0c09a8d3f620d9464e624b8f17572-1080x1350.jpg",
    "tint": [
      "#7d9380",
      "#6c826e",
      "#48997a",
      "#508b70"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGgAAAgIDAAAAAAAAAAAAAAAAAAUGBwECBP/EACkQAAEDAwIFAwUAAAAAAAAAAAECAwQABREGMQcSEyFBFCIzI0JRcXL/xAAYAQADAQEAAAAAAAAAAAAAAAACBAYBA//EACMRAAIBAwMEAwAAAAAAAAAAAAECAAMEEQUSIRMiUZExQWH/2gAMAwEAAhEDEQA/AOG5Rrg2lycud9FayEoB770tWqZDiB6XdELQpXbpnBSPNPODkN+4R1u6iK3W2V4aZcGO/kmpdrLhxZp2n5jtuK2ZSUqdbAV7Sd+XH4rOi6jGYktvbhCm0chfY+fch+nbi67bypqYpxHUOFZ32oqiV3CbDWthtx9kIJHIkkAGih6P7FKmmbnJRsDx4l+ab1DHjNLal9ULVnCgdyaYOX2MgKJmSgnwDsagf3it5Hxj90O2TIu3cd3Jmb1pxu43F2X6flDvuGCNqKYsfA3/ADRXIuw4l9b6fQqUlc55A+5//9k="
  },
  {
    "title": "EN TERRASSE",
    "client": "YASS ENCORE",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for En Terrasse, a show on Twitch hosted by streamer Yass Encore. \n\nDeliverables included a waiting screen and reusable promotional visuals to promote episodes throughout the year.",
    "card": false,
    "image": "yass-encore-en-terrasse-3",
    "size": [
      750,
      1334
    ],
    "alt": "Narrow vertical version of the En Terrasse poster with three men on green.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/57b0ef79e497209bfe5224d1c43e8602176f0138-750x1334.jpg",
    "tint": [
      "#879787",
      "#748573",
      "#61a88d",
      "#62a78b"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAkABQDASIAAhEBAxEB/8QAGgAAAgMBAQAAAAAAAAAAAAAAAAcDBQYCBP/EACkQAAEDAwMCBQUAAAAAAAAAAAECAwQABREGEjETIgchQVFhFCOBocH/xAAYAQADAQEAAAAAAAAAAAAAAAABAwQCBv/EACERAAEDBAIDAQAAAAAAAAAAAAEAAhEDBBJBBTETFFGR/9oADAMBAAIRAxEAPwCsuV6vCrnL2vzg2Fq2qyQD8CvJGvGoHGlLeE5gDG1RcJCs/wBrW6cbe15aQ7FzGQFZUtSeVew96q9Qab1bHtDv2S4llRUooVkkDhWKSG1AIxUo4+1ax7ZJJA3s9/itdMXa6i3rTIkSA4l1QIKs+gopVWrxBl2uOuPLa6z28qJB4+P1RWPE86SjYhpxYTCe+jkotED6VlAbbZPanPFb6LLQ/G7iCSMEH1FLK13GPKZfUh9pKikDB5zmpmrlcG1FLcuOEjz/ABVXsNiIUx5FoM4kz8SV1v4e3R3VlzctbaREU8pSBnjNFNWe9FlyOq87udIwsoOBmikmo/SqbylvAkFYFLimncoOKldmPKa25A8+RRRRPa4imTiV3HeX0x3UUUUVppML/9k="
  },
  {
    "title": "FRENCH BATTLE",
    "client": "WEBEDIA",
    "category": "Social Media",
    "featured": true,
    "year": "2023",
    "description": "Art direction for French Battle, a studio show hosted by streamer Bruce Grannec and produced for FIFA 23’s Team of the Year (TOTY) event.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "image": "webedia-french-battle-cover",
    "size": [
      1920,
      1080
    ],
    "alt": "French Battle shield logo in gold on a dark blue background with blue crystals.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/dd93ab639f198488771c551e2ece31ab6faa1b08-1920x1080.jpg",
    "tint": [
      "#0d0d28",
      "#0a0f49",
      "#090e47",
      "#0d1861"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAMFCP/EACAQAAICAgICAwAAAAAAAAAAAAECAwQAEQUhEjETFEH/xAAXAQADAQAAAAAAAAAAAAAAAAADBAUG/8QAGxEAAgMBAQEAAAAAAAAAAAAAAREAAgMSBDH/2gAMAwEAAhEDEQA/AMzxL9u7HHM4Ea9d+tZR5WlUjr/JXZAynWh+5PdQG6GP5JQJoAPRUdZa18y07cDW7ClKtx1l68bBlUEbA3hirkjpN4qxCgDQGGaemVOQxEXc/DP/2Q=="
  },
  {
    "title": "FRENCH BATTLE",
    "client": "WEBEDIA",
    "category": "Social Media",
    "featured": false,
    "year": "2023",
    "description": "Art direction for French Battle, a studio show hosted by streamer Bruce Grannec and produced for FIFA 23’s Team of the Year (TOTY) event.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "webedia-french-battle-1",
    "size": [
      1920,
      1080
    ],
    "alt": "French Battle stream screen with the gold shield logo and a 9:56 countdown.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/b0c2f3aa020db835a191a01f3cab2e160dc3b03b-1920x1080.jpg",
    "tint": [
      "#0f0f2e",
      "#0d144a",
      "#0a0f4a",
      "#0e1b63"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwABAQEBAAAAAAAAAAAAAAAABQAECP/EACMQAAEDAwMFAQAAAAAAAAAAAAEAAgQDBRETIUESFCIxMnL/xAAXAQADAQAAAAAAAAAAAAAAAAADBAUG/8QAHBEAAgICAwAAAAAAAAAAAAAAAQIAEQMSBBMh/9oADAMBAAIRAxEAPwDmaLTZXuLe4eAwnJJ5TF4ixGRg6n0teCC0Y9oqq1odsOVuvJ3ifkK1l4tZdyYFXtYjDtjzGpnXpsyM4JUj5VV+qPI/IUtIvWAARENXPtz/2Q=="
  },
  {
    "title": "FRENCH BATTLE",
    "client": "WEBEDIA",
    "category": "Social Media",
    "featured": false,
    "year": "2023",
    "description": "Art direction for French Battle, a studio show hosted by streamer Bruce Grannec and produced for FIFA 23’s Team of the Year (TOTY) event.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "webedia-french-battle-2",
    "size": [
      2794,
      1152
    ],
    "alt": "French Battle gold shield logo on a blue and black transition screen.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/ed0d6ce55fab84a4f875294bf282ccaf8abc4622-2794x1152.png",
    "tint": [
      "#141522",
      "#111b61",
      "#0f1443",
      "#0f1656"
    ],
    "lqip": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAICAYAAAD5nd/tAAAACXBIWXMAAAPoAAAD6AG1e1JrAAACMklEQVQokRXPW2vTYBjA8ed535zeJmmz9LB2B+2BYdfSju7QduvabZ2DCXMbXikIKqwIDsWp4EQ/gXcKfq1chJBvEQght3kf2e3/4gd/ALQyRDPWtIJfqrWDtY3DpLS2JTWjRIzlSddcEqJMQlRI1aqEfI2AbxJoxxKsdykU7kKw33vg3kdQ+5MBopUxFDHntp93HgXucjsx8+uSKy4ZRolq1Qa1mpvUbHSosvyEdLFBqPQJjTPJ8osUl76FkL/1oPgzgpV/GXBmZgyNmKHwdb0Y6KKacLUsFbVCpVKDet1tGg8nNNybUKczpmJ5QIqxQ5p1IUXxU8qL9yHYtx64PyKo/X0ARYaQixFtn/FywHgtQb4iTbtOrdYWjYdTmh6e0OFkTsPhnB7XD0hYIzKdS+lU71Ld+R6itfBw6WsEy78flt0MsBwD1nxk9QBYI0HelFahTa3WkAaDGY1GcxqNn9Jg+5Qe1ack7H3KFc5lvvg21e2bkInXHnM+RFD6lQGydga8EwPr+sh7AfBeArwnVdGngrtL6/UJdftz6vZPab05o3xxTIoxIi13IoV9kSriMkTxykNrEYHzMQPUjzLUjmLQpj7TZwHqswS0iQRtn5gxppwzocrqEVVWZ5RzHtougbpLXJtJRX+WMvVFiOLGQ/M2QvNNBsy8zkBcxSz33Nfsq0CxrhIU5xKMMwJjTsw4JjU3JVUcENNHBOoegbJDqBxIplynyBch6J89EF8iMF5m/wFvh82wBHdCTAAAAABJRU5ErkJggg=="
  },
  {
    "title": "FRENCH BATTLE",
    "client": "WEBEDIA",
    "category": "Social Media",
    "featured": false,
    "year": "2023",
    "description": "Art direction for French Battle, a studio show hosted by streamer Bruce Grannec and produced for FIFA 23’s Team of the Year (TOTY) event.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "webedia-french-battle-3",
    "size": [
      1920,
      1080
    ],
    "alt": "Stream overlay on a FIFA 23 football match, with players' webcams and a score bar.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/acb508bd56d397d6292b8f2b6371f90f8432fb45-1920x1080.jpg",
    "tint": [
      "#55924a",
      "#55924c",
      "#508842",
      "#4a7b44"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAAAAYD/8QAHxAAAgICAgMBAAAAAAAAAAAAAQIDBAAREiEFIjFh/8QAFgEBAQEAAAAAAAAAAAAAAAAABQEC/8QAGxEAAgIDAQAAAAAAAAAAAAAAAQIAEQMEITH/2gAMAwEAAhEDEQA/AMRFXdtlU5fPmFpVoEkZFiQd8iBrJaranL3dyt6b4/mY1bliQSiSV2Bi32cGGBu2YQuuzIXvyV3j79cVgtO0giBI0p6BxkP4k8K7hOhzPQxlfDTHswwINXP/2Q=="
  },
  {
    "title": "FRENCH BATTLE",
    "client": "WEBEDIA",
    "category": "Social Media",
    "featured": false,
    "year": "2023",
    "description": "Art direction for French Battle, a studio show hosted by streamer Bruce Grannec and produced for FIFA 23’s Team of the Year (TOTY) event.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "webedia-french-battle-4",
    "size": [
      1920,
      1080
    ],
    "alt": "End credits for the Toty French Battle on a dark blue background.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/47aac3625953e3d17e5eb96abb0ee5350ddbba46-1920x1080.jpg",
    "tint": [
      "#20254e",
      "#091444",
      "#111745",
      "#171a34"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAMEB//EACAQAAEEAQQDAAAAAAAAAAAAAAEAAgMEEQUhMVETImH/xAAWAQEBAQAAAAAAAAAAAAAAAAADBAX/xAAaEQACAwEBAAAAAAAAAAAAAAABAgADEQUx/9oADAMBAAIRAxEAPwDBNQtv1ItlfguIAcT2o7NL2aYgON89qaMYnOO1bfcfE3dadykOYKkERMMgjaWu5BQnUgDXaSAT9QqU6NlahM8hNSrHZ//Z"
  },
  {
    "title": "HUSTLE GAMES OFFLINE",
    "client": "3DMAX",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for 3DMAX’s Hustle Games tournament, featuring Riot Games’ 2XKO and streamed live on Twitch.",
    "image": "3dmax-hustle-games-offline-cover",
    "size": [
      1920,
      1080
    ],
    "alt": "Lime green banner for Hustle Games Offline: the logo between two illustrated fantasy fighters.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/46e3c8edf01bc13b45b0693283bbe04a432b5fc8-1920x1080.jpg",
    "tint": [
      "#93bf55",
      "#8db459",
      "#82a851",
      "#7b9c52"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAQFBgf/xAAmEAACAQMCBAcAAAAAAAAAAAABAgMABAUGERIhMXEHExQiQUJh/8QAFwEAAwEAAAAAAAAAAAAAAAAAAgQFBv/EABwRAAIDAAMBAAAAAAAAAAAAAAECAAMREhMxgf/aAAwDAQACEQMRAD8Av6QzGTix97NEnq3DMxZn3MhA+opxtVXGWsLqLIwHFIkJfzmPIOPip/g1awtbJOy7yqWUHc9O3StRm4Ir+7tra7jSWAyuShHI7DlWPt61vKlfsQObOXY/UrpCwmEcjcZ9/DtxftFOa0tLe1y6RW8KRxrAmyqO9FVFrRxyz2Hgn//Z"
  },
  {
    "title": "HUSTLE GAMES OFFLINE",
    "client": "3DMAX",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for 3DMAX’s Hustle Games tournament, featuring Riot Games’ 2XKO and streamed live on Twitch.",
    "card": false,
    "image": "3dmax-hustle-games-offline-1",
    "size": [
      1920,
      1080
    ],
    "alt": "Lime green stream screen for Hustle Games Offline with illustrated fighters and a 10:00 countdown.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/8220e6d93514304bf1751b4f74cb7faca4cb5512-1920x1080.jpg",
    "tint": [
      "#698648",
      "#9fcb5e",
      "#678842",
      "#6c854e"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAYIA//EACEQAAICAgEFAQEAAAAAAAAAAAECAwQABREGEhNRYSIy/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAQG/8QAHREAAgEEAwAAAAAAAAAAAAAAAAECBBITIRVhof/aAAwDAQACEQMRAD8Ayi2PijvUh4Yh/KzRLypHzGjpHaWZdK6a143uRgBVYdqAA+/eKjALWu9oA7R+fmJEVuwmzrIk0iozNyobgHM+qdVCcSRRu0U1pmMtFX2q10tsSWCMOPmGSR1XtL0W5lSK3OiADgK5Awxwqlu/wYez/9k="
  },
  {
    "title": "HUSTLE GAMES OFFLINE",
    "client": "3DMAX",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for 3DMAX’s Hustle Games tournament, featuring Riot Games’ 2XKO and streamed live on Twitch.",
    "card": false,
    "image": "3dmax-hustle-games-offline-2",
    "size": [
      1080,
      1350
    ],
    "alt": "Lime green Hustle Games poster with an empty player list grid.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/2f16df6790af942ac5c0c877b9a967f41d6a1c0a-1080x1350.jpg",
    "tint": [
      "#a2d558",
      "#a3d757",
      "#5f7941",
      "#5b733f"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGQAAAwADAAAAAAAAAAAAAAAAAAUHAgQG/8QAKRAAAgEDAwMBCQAAAAAAAAAAAQIDAAQFBhExBxJBIRMVMjM1QnFygf/EABgBAAMBAQAAAAAAAAAAAAAAAAIEBgEF/8QAJBEAAgECAwkAAAAAAAAAAAAAAAECBCEDE1EFERIVI0FSkbH/2gAMAwEAAhEDEQA/AK/fF47C4axjDXKISqny3ikOlcnm7+6ZMvYpbxqnoy+WrmNY3uQh1FepBLOsYQbBSduKSnI5TcbTXPy9+TzUVCj6fa/s56jvRZjAoJ7gCT5FFKdFSSzactXuGdpCDuW55opKWG4toB2IxP1ryXtSr4axikX0YTN6msX60ZERke7cV3bbht+Kj+ovqkv4FaM/2frVotm0qtwfR3KjoWq06w5+eEPGcXEvHYVI2oqLRfD/AGij5fTeCNy46H//2Q=="
  },
  {
    "title": "HUSTLE GAMES OFFLINE",
    "client": "3DMAX",
    "category": "Social Media",
    "featured": true,
    "year": "2025",
    "description": "Art direction for 3DMAX’s Hustle Games tournament, featuring Riot Games’ 2XKO and streamed live on Twitch.",
    "card": false,
    "image": "3dmax-hustle-games-offline-3",
    "size": [
      1080,
      1350
    ],
    "alt": "Lime green Hustle Games poster with illustrated fighters and a Top 8 bracket.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/0b782a9098919ab788c5b9cdf0e3de82dcf9f139-1080x1350.jpg",
    "tint": [
      "#84ac4e",
      "#7ba24a",
      "#4b5f38",
      "#4a5c39"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAUEBgcD/8QALBAAAQMCBAMHBQAAAAAAAAAAAQIDBAAFBhESMRMUIgcVQVFhcXIhMjM1gf/EABkBAAIDAQAAAAAAAAAAAAAAAAAEAQIFBv/EACMRAAIBAQcFAAAAAAAAAAAAAAABAhIDBBEUIVHwEzFSkbH/2gAMAwEAAhEDEQA/AHUDG7945yAm2vRpOklPgoDzqLGvz1gSFT7ouS+82Q0kp16CPE1XpkqQnESJL7/Cllef16SQdv5THGaI0exx5M1aWrk24SUIABUk7H2rmcvZJqKjo+ehLBD629pNu5RPejLglZnVw09J9RRWct2aZNQmSWkHijUCvPOipdxuuOv0KYiC+4gmX+9Ovrt3LOkjVmv7R6V1xFLkzmW3FtoceZQEjr3AqtYg/Zq+AqHJ2T8a2+jGDSiu3NxilI0u247urtvjhhNsS20gNgKScxl50VlcP8R9zRVsnYeIUR2P/9k="
  },
  {
    "title": "HUSTLE GAMES OFFLINE",
    "client": "3DMAX",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for 3DMAX’s Hustle Games tournament, featuring Riot Games’ 2XKO and streamed live on Twitch.",
    "card": false,
    "image": "3dmax-hustle-games-offline-4",
    "size": [
      1080,
      1350
    ],
    "alt": "Lime green Hustle Games poster: a man in a Red Bull cap among illustrated fighters, announcing the Gotaga victory.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/e49db96f2e8b0f534800b16caff98d025fa26a09-1080x1350.jpg",
    "tint": [
      "#88b44e",
      "#89b54e",
      "#58713e",
      "#4f653a"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAUGBwP/xAAqEAABBAEDAQYHAAAAAAAAAAABAgMEBQAGERIhBxMxQXKBFDM1Q1Ghwf/EABcBAAMBAAAAAAAAAAAAAAAAAAEEBgP/xAAhEQABBAEDBQAAAAAAAAAAAAABAAIDEQQFElEhIjJBcf/aAAwDAQACEQMRAD8AvbDUseLAll1ssyW0kpaWOijt5HIjs61Y+lDzs6Oe4WsrUvl0QPfyzvY11jG1CqofeBgOjmkuAKLg/mLJOi7WJHeCH2lxgsq4p6bI8dsk44YGsLHHypICqorWq+2gWTHxEQ960SRySk7E4ZlFJq22rIZiRo8dLbayAFjr+sMXdp777R0+obCoiJr+wZsg5Ytc5iQU85KtvH8Y9m9pVo1CUiQK9KXEkBIUdyNszLWv1RHoGJpf2/TlS7BgJFtTRjbwr6sv5a4vNoxyFKJPNzqDhkPD+T74ZqcaI+kdjeF//9k="
  },
  {
    "title": "INSTAGRAM CARROUSEL",
    "client": "BODA MEDIA",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "Social media carousel for Boda Media, spotlighting emerging Korean rapper Luci Gang. The goal was to tell her story through a series of striking visuals.",
    "image": "boda-media-instagram-carrousel-cover",
    "size": [
      1080,
      1350
    ],
    "alt": "Instagram carousel cover: a young woman with curly black hair crouching, titled Meet Luci Gang, a rising voice in Korean hip-hop.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/e244f2660f7834e5df89d96ebf7f44d4643729b5-1080x1350.jpg",
    "tint": [
      "#ccccc5",
      "#d3d7cd",
      "#575854",
      "#51514f"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGgAAAgIDAAAAAAAAAAAAAAAAAAcGCAMEBf/EACMQAAEDBAEFAQEAAAAAAAAAAAECAwQABQYREgchMTNBMnL/xAAXAQADAQAAAAAAAAAAAAAAAAAAAgMB/8QAGxEBAQADAAMAAAAAAAAAAAAAAQACESEDE0H/2gAMAwEAAhEDEQA/AH31ByFnEcTuF1QUpdQnTfM9io9hS+6aZ/dXsrVZ77NamIkRRJZeQnQSfqawdW75aLvjq7Tc3iDJJDRHxQG91GOm+SWO3wYKVvMJ4gNIWsaKlDzon5UclMgxmx8Z63XH5WMYmodbC96B8A0VCm8ni8BpQ1870VU3TBDtWO+ZnEdjNolQhIcbVyCuWqi8q+29ciG45awOKuyeegkVxLn7FVpzP0x/IrE7C9CaK825q2xttvwE73qilyz6xRTTX//Z"
  },
  {
    "title": "INSTAGRAM CARROUSEL",
    "client": "BODA MEDIA",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "Social media carousel for Boda Media, spotlighting emerging Korean rapper Luci Gang. The goal was to tell her story through a series of striking visuals.",
    "card": false,
    "image": "boda-media-instagram-carrousel-1",
    "size": [
      1080,
      1350
    ],
    "alt": "Instagram carousel slide: a smiling woman in black glasses and braces above a short biography of Luci Gang.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/b4bf6b93dabb32afcd5783a81009b05186dddc69-1080x1350.jpg",
    "tint": [
      "#dbd3cc",
      "#54483f",
      "#0c140e",
      "#0a110b"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAMFBgcE/8QAJxAAAQQBAwIGAwAAAAAAAAAAAQACAwQFBhESBzEIISIyUXETQXL/xAAXAQEBAQEAAAAAAAAAAAAAAAADBAEC/8QAHBEAAgICAwAAAAAAAAAAAAAAAAEREgIDITJR/9oADAMBAAIRAxEAPwDfLNvg98LXx/n4lwaVgHVuS/fwtq1k4RM6IkQSMfsI/nyT5/ENSuQ86uCs+rcF+4JCyzWPUfI6jqy1DTdDWc4nixuxd9qfZeVUfXlrh2fJVKurMlUhEUUjHMHbm0EoSqU+n2QBuTjuizv6hHtsEJoBIrG3YIIQx7pAf2APJdk96CNoJMrSe247qvM9w+1K5321/wCVmXZE+cXS9I61IJZ3PaSQflCShdjn/9k="
  },
  {
    "title": "INSTAGRAM CARROUSEL",
    "client": "BODA MEDIA",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "Social media carousel for Boda Media, spotlighting emerging Korean rapper Luci Gang. The goal was to tell her story through a series of striking visuals.",
    "card": false,
    "image": "boda-media-instagram-carrousel-2",
    "size": [
      1080,
      1350
    ],
    "alt": "Instagram carousel slide: a woman with curly hair drinking through a straw in a city street, above text on Luci Gang's music.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/7f250e701a391e102451d713fafc6a6cb5dce1b5-1080x1350.jpg",
    "tint": [
      "#4d6a7d",
      "#486776",
      "#80726f",
      "#545750"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGQAAAwADAAAAAAAAAAAAAAAAAAUGAwQH/8QAKhAAAQMDAgQFBQAAAAAAAAAAAQIDBAAFEQYSFCE0URMVInFzMzVSgbH/xAAVAQEBAAAAAAAAAAAAAAAAAAAEBf/EABwRAAICAwEBAAAAAAAAAAAAAAEDAAIEESExEv/aAAwDAQACEQMRAD8Aio2n9yRvaJ/VZ12BCR06c+xq1v8AJjWSG+46CHED0J/I1Gw9TXOPOZ83iBMeQMtgcjSmtWuwrY9MEvHayptQeRa7Yl7zhGB2xRTifqsMyloEJOB3NFIFeQ/2BwmN7fJtsy8pLzjj8RKClzieZBre1fpeHco6ZMW57eFaPhNKTy71DROod+QVYzPtrnxn+VD0GM3fsuNcVUoqnAd7nMmXkIRhySArJyMZoqfc+or3NFLq06gTj035P//Z"
  },
  {
    "title": "INSTAGRAM CARROUSEL",
    "client": "BODA MEDIA",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "Social media carousel for Boda Media, spotlighting emerging Korean rapper Luci Gang. The goal was to tell her story through a series of striking visuals.",
    "card": false,
    "image": "boda-media-instagram-carrousel-3",
    "size": [
      1080,
      1350
    ],
    "alt": "Instagram carousel slide: two performers on a stage above text on Luci Gang's career.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/f64ceef931b4fca9521bb654660745d8d77cfa2d-1080x1350.jpg",
    "tint": [
      "#463c3e",
      "#5c4c4f",
      "#0e1810",
      "#0c180e"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAUDBAYH/8QAJBAAAgIBAwMFAQAAAAAAAAAAAQIDBAAFERIGIUEUMTJRcXL/xAAXAQEBAQEAAAAAAAAAAAAAAAADAgEE/8QAHREAAgIBBQAAAAAAAAAAAAAAAAECERITITEyUf/aAAwDAQACEQMRAD8A5Fe070j11ZRyEZLefOORoEstSNvSsaoYbzL7DcYlp65pdhRJLWndSvDi0wHbG0HWEVSi1NYJRA3YAyjtkukJqxjyyCLT1hDRqu4UnbDFdnrCjFMymKcn9BwyqMzZktOsQR10V5Y9/opvl+zPAgXnJGu/seG+ZdPkP3Guu/Cv/OG+yOWaSml6U9QMbWmMbh1PkDbDKmGIMlWx/9k="
  },
  {
    "title": "INSTAGRAM CARROUSEL",
    "client": "BODA MEDIA",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "Social media carousel for Boda Media, spotlighting emerging Korean rapper Luci Gang. The goal was to tell her story through a series of striking visuals.",
    "card": false,
    "image": "boda-media-instagram-carrousel-4",
    "size": [
      1080,
      1350
    ],
    "alt": "Instagram carousel slide of text on Luci Gang's latest news, above two posters for her first solo concert.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/b01f7c9f8c8d605c553f1750351a60c852edfa09-1080x1350.jpg",
    "tint": [
      "#101a12",
      "#111b13",
      "#a99b97",
      "#b7a4a0"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAUEBgcI/8QALRAAAQMDAQYDCQAAAAAAAAAAAQIDBAAFEgYHERQhMXQ2YbEiIzdBQmJxgcH/xAAXAQADAQAAAAAAAAAAAAAAAAABAgME/8QAHREAAgICAwEAAAAAAAAAAAAAAAECEgMhBBExUf/aAAwDAQACEQMRAD8A52tzba2G8ksE/PIc6nPRmEt5BpgeZqWvSuobOnGfYrgjH6ggkU0t2k9RXcITCtE11KhyUU4pH7NI3sjKylpFBuASJSsQgD7elFauNheqZfvVuQI6j1bcfBUPzRRsjQsc+vDo+5zrczqONaG5sniX05J3EKAHnTe8QUtW5yW/McMZpBXg2N3IVmcj45RO3/hrUNWeD53br9KSiLrlZfexBpefYrxa+LjsAArUlQcV7WQ60VQdmHhtfcL9BRRpH4F58r3dn//Z"
  },
  {
    "title": "LA TIERLIST DES NOTES",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": true,
    "year": "2026",
    "description": "Art direction for La Tierlist Des Notes, a studio show hosted by Zack Nani to promote the release of EA FC 27.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "image": "zack-nani-la-tierlist-des-notes-cover",
    "size": [
      1920,
      1080
    ],
    "alt": "La Tierlist des Notes logo on bright green, for EA Sports FC 27.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/86cf3ce579fc2662816ba8a492c4055b6aafb8f1-1920x1080.jpg",
    "tint": [
      "#15f692",
      "#57f3b5",
      "#16f38a",
      "#33f395"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAQGAgP/xAAgEAABBAICAwEAAAAAAAAAAAABAAIDBAURISIjMTJB/8QAFwEAAwEAAAAAAAAAAAAAAAAAAgQGB//EAB0RAAICAgMBAAAAAAAAAAAAAAECAxEABAUhMUH/2gAMAwEAAhEDEQA/ALfiGB8jZAZB8gJPHzXJ75hsuiMJA7tGtFdpPeljG9pH7505IxuQCg+ZhWvPCImR47JqjZ6y/oZ/G46rHVBd4xo8fqElaoVXvY50LSS0bKEJkmBoVlcu7yEQCIVoedHzP//Z"
  },
  {
    "title": "LA TIERLIST DES NOTES",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "Art direction for La Tierlist Des Notes, a studio show hosted by Zack Nani to promote the release of EA FC 27.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "zack-nani-la-tierlist-des-notes-1",
    "size": [
      1920,
      1080
    ],
    "alt": "La Tierlist des Notes stream screen: four smiling men on green and a 10:00 countdown.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/0e9f7919078d541c16e3fa923a0de3266c78606b-1920x1080.jpg",
    "tint": [
      "#4f8862",
      "#62eab2",
      "#118a54",
      "#38cc88"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAgMAAAAAAAAAAAAAAAAAAAYCBwj/xAAhEAACAgICAgMBAAAAAAAAAAABAgMEABEFIQYSBzFBE//EABYBAQEBAAAAAAAAAAAAAAAAAAMEBv/EACERAAEDBAEFAAAAAAAAAAAAAAEAAgMEBRExEiEiUXGB/9oADAMBAAIRAxEAPwBCteR2a14RQ0AbZb1Wyuydb/MuCK9UtcGIK98WeRQAyqOv59fR1+4t8nTrxcXLPHCizKnTAdjF34wQCbliN7LKSd/eTxua9ruPTCwFRdorlTl8kI7CMfT5HtaB8Y8jq1eErQ2fZJkXTADfeGQFCq8EDNCpYxrs4YDpJgcDCA1ldGeEZaGjW9L/2Q=="
  },
  {
    "title": "LA TIERLIST DES NOTES",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "Art direction for La Tierlist Des Notes, a studio show hosted by Zack Nani to promote the release of EA FC 27.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "zack-nani-la-tierlist-des-notes-2",
    "size": [
      1920,
      1080
    ],
    "alt": "Studio shot of four men at a round wooden table in a room hung with football shirts.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/e416d9d95368b4d30ec84fb9314c1d1d7c4d6ba7-1920x1080.jpg",
    "tint": [
      "#6a7361",
      "#625f50",
      "#353c2b",
      "#303529"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAQGB//EACEQAAICAQQCAwAAAAAAAAAAAAEDAgQABRESIQYxEyJx/8QAFQEBAQAAAAAAAAAAAAAAAAAAAwH/xAAaEQEAAgMBAAAAAAAAAAAAAAABAAIEEUEh/9oADAMBAAIRAxEAPwCYrazpl2+mpSWsK25TYyYiB+A+8c19FKjUc9Fqq34wJRAMdzmOKiJMiJdgkDGdfrKU9cVx4xI9bnADbqHWx4vJb1PKKk68Cx0Yz27BOGZ9BcOI+owyNSIZCcn/2Q=="
  },
  {
    "title": "LA TIERLIST DES NOTES",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "Art direction for La Tierlist Des Notes, a studio show hosted by Zack Nani to promote the release of EA FC 27.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "zack-nani-la-tierlist-des-notes-3",
    "size": [
      1920,
      1080
    ],
    "alt": "Stream layout comparing two gold player cards, with webcam windows at the bottom.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/e7d784fdbf8f4ce65dae86ce784a1644119bdf3f-1920x1080.jpg",
    "tint": [
      "#4c765a",
      "#457a5a",
      "#508e69",
      "#4c895f"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAMHAgX/xAAkEAABAwQBAwUAAAAAAAAAAAAEAQIDAAUGERIHIaEiMUFxgf/EABcBAAMBAAAAAAAAAAAAAAAAAAEEBQb/xAAeEQACAgICAwAAAAAAAAAAAAABAgMRAAQFIRIx8P/aAAwDAQACEQMRAD8An+TCl3Xq0WLISSLbJJlRJWrprU18L7U2+4kODjdzNCvZBBg8nGJjZtqv5VDuVrDJthjJ4Ee2R23bVe67+65WK4vZobkr4wWI5Gqqety+N0swZj5A0MjpyevG6azpbGu+sf0jvpkGFDsNc106SP2sybd5orBwQ45szIY+DOW9Iq0UTd+8ynISTDakCTMBZ6+Of//Z"
  },
  {
    "title": "LA TIERLIST DES NOTES",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "Art direction for La Tierlist Des Notes, a studio show hosted by Zack Nani to promote the release of EA FC 27.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "zack-nani-la-tierlist-des-notes-4",
    "size": [
      1920,
      1080
    ],
    "alt": "A bearded man in a cap talking into a microphone in front of hanging football shirts.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/f28472408290ed6dd2374dee7668597186095d2b-1920x1080.jpg",
    "tint": [
      "#545a40",
      "#b04f35",
      "#8f8d7d",
      "#a17663"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAQGBf/EACIQAAICAwABBAMAAAAAAAAAAAECAwUABBETEhQhMVFigf/EABUBAQEAAAAAAAAAAAAAAAAAAAQF/8QAHhEAAQQBBQAAAAAAAAAAAAAAAQACAwQTEiExQYH/2gAMAwEAAhEDEQA/AI+kpLm0Zt6uhaTac9Lg8CjNjX0Jp9Ta2Tr7HvdTgnWQ9B/Pxl9ezPV1dcle3t1YgEIOdxSskeS72/We+RFV/wBhw/eExB8WlJqzGrOHN6Ki9LWmsITOr+Ne8Cr9DDHqxjHBIqfCiVuD+4ZKxkcq7LfcXktG3i//2Q=="
  },
  {
    "title": "LA TIERLIST DES NOTES",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "Art direction for La Tierlist Des Notes, a studio show hosted by Zack Nani to promote the release of EA FC 27.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "zack-nani-la-tierlist-des-notes-5",
    "size": [
      1920,
      1080
    ],
    "alt": "La Tierlist des Notes end screen: four smiling men on green and the word Merci.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/50711d87b8076bfa5540842960f2626f4b0f0216-1920x1080.jpg",
    "tint": [
      "#4c8b62",
      "#62e8b1",
      "#0b8653",
      "#40cf87"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAUHAwb/xAAhEAACAgICAgMBAAAAAAAAAAABAgMEAAURIQYSBzFBUf/EABYBAQEBAAAAAAAAAAAAAAAAAAMEBv/EAB0RAAEEAwEBAAAAAAAAAAAAAAECAxExAAQFQRL/2gAMAwEAAhEDEQA/AOH23ljSXlOt10onfhUnk5LgfzKnrr6WtCsD2TJtAA0ijpYx+DkfZxHsqdaHVyzxQosqp0wHYxZ8fSPJrrnuxPrKADz3kqFhQIQIjMA91mehrFTjIhEAeWY8oRly8Y8jq1dJWhs+yTIvDADnvDM46NZ68DPCpYxjk4YKnHgYEYB3N5o/DRSEirrP/9k="
  },
  {
    "title": "LE MATCH DES HÉROS",
    "client": "WEBEDIA",
    "category": "Social Media",
    "featured": false,
    "year": "2023",
    "description": "Art direction for Le Match des Héros, a charity football match held at Stade Bollaert-Delelis in Lens to raise funds for UNICEF.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "image": "webedia-le-match-des-heros-cover",
    "size": [
      1920,
      1080
    ],
    "alt": "Le Match des Héros title in metallic letters on bright blue, with a Unicef mark.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/207e16774ea34b90c61d908d796729658fb09f30-1920x1080.jpg",
    "tint": [
      "#076fd9",
      "#0767c2",
      "#155ca0",
      "#146abe"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAQGAwX/xAAgEAACAQQCAwEAAAAAAAAAAAABAgMABAUSESEiJEFh/8QAFgEBAQEAAAAAAAAAAAAAAAAAAwYH/8QAGxEAAgMBAQEAAAAAAAAAAAAAAQIAAxGRYaH/2gAMAwEAAhEDEQA/AJKytnyVsLiN4xBsBuWAptMZFM3oTxs6dFSwG1R2CldcbAgYhdR18rs3bGNIyh1JXk8VoaWXOoIbN8kI1aISmfYjl4chNes1vdGJAOCv7RWMk0mx8zRRtRWxLHemIhdVAAHBP//Z"
  },
  {
    "title": "LE MATCH DES HÉROS",
    "client": "WEBEDIA",
    "category": "Social Media",
    "featured": false,
    "year": "2023",
    "description": "Art direction for Le Match des Héros, a charity football match held at Stade Bollaert-Delelis in Lens to raise funds for UNICEF.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "webedia-le-match-des-heros-1",
    "size": [
      1920,
      1080
    ],
    "alt": "Le Match des Héros stream screen in blue with a 10:00 countdown.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/17b57ab900fcd0377f7bedafc5b362dc60dffec8-1920x1080.jpg",
    "tint": [
      "#075698",
      "#075695",
      "#184b7f",
      "#174c86"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAUGAgf/xAAhEAACAgMAAQUBAAAAAAAAAAABAgMEAAURIQYSMUFxwf/EABUBAQEAAAAAAAAAAAAAAAAAAAUG/8QAGxEBAAIDAQEAAAAAAAAAAAAAAQACAwQRgdH/2gAMAwEAAhEDEQA/AI7R0o7upryiKARqFUs3BjIaqlOwNIVy6fKsQPdnLtdsLSVY0SdggA4PrG17aXWjj7OfA8cAH8y1psqHHnhI+2iC/Wa9TyldoVjhiVQgHOfuGTGytzvY68rE8ww7PejkWI4dZrjCf//Z"
  },
  {
    "title": "LE MATCH DES HÉROS",
    "client": "WEBEDIA",
    "category": "Social Media",
    "featured": false,
    "year": "2023",
    "description": "Art direction for Le Match des Héros, a charity football match held at Stade Bollaert-Delelis in Lens to raise funds for UNICEF.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "webedia-le-match-des-heros-2",
    "size": [
      1920,
      1080
    ],
    "alt": "Broadcast layout for Le Match des Héros: two video windows on blue, a studio interview and a player.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/d949bdd6f81ca5d7c84a47431ef930779929727b-1920x1080.png",
    "tint": [
      "#306da5",
      "#427cb2",
      "#243b5c",
      "#383b5b"
    ],
    "lqip": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAALCAYAAAB/Ca1DAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADGklEQVQokR3F7VPTBQDA8d94cmOblV7ngcxAQMguHxM5oMHY5gY0YhMbe2TCYMCYP8YeGOM3hjByEzU1e+EdPuAZZHlncdfZm7o6oDDpkHpBl9ff8u2uz5uPIEtvIUv/gWxqC1nsd/LCL5EFt8gPbKMO/kVFbJeT6X84Pvea8um/UYs75AdekidukZfaIW/uT2SZHfIyr5DNbSPsia8jj6+jiK5RHN5AGdyguHcNtfdXDovbaGd26ci+puPGv7Rmdjky8oI3XT+j8q+himyiTGxSPPkbiuQm8uQLhKpL33BM/JK66ApN0iraye+pG3jCcecS9f3LGEaf0jX1I323XuGd/QVD/zIN3iWaR1fQRb+mKfYV2uQzdPM/cWZ+A8E0mMU3HCcST5LKfYa08AWhyGVcrhE6rT4sVj/D4avcWnxONrvISP84CXGC65fTLEgJZifiXMvd5M7jH5i4v47Q7hhj0OUkOeRmRgox++k4UmqYoYEeTEYDOp2ZUCjBvbuPuJ2ZRwoM8HniEt/lojybCXA/6uNhJsnjB8tk7j5HOKV3YOnowu+2Ewz3MHXdTeqmD3/US535ArVaH12+aaRklikxQtg/TDok8iglspoOsBQfYFGKsXjtNtOZhwjlJ9vR6jvpcXroE7uR7jhJ3Oile9DBqbY+qo0xGqwpnK4QHnsvn9hcuC+4SftdrCQ8PJ0JsZqb5tuFK+QmryJUnu2hweTGYg9gH/QTuTLO0OQYuo97OG30cqYzQWNXEn2HH73RTmPLeT5sseHq7CYXuMi9iXGepCUexCeJXEwglNQPUdUc5Kh+lGPGIE3no9R9FOZwfS/lZ33Utooc1Y9R3ThAxQceDp5wUPq+ndrTTrTaPsyGAJZzQ5ia/Zyo8yPIazwU17hR1jhQHbGzt9qBqtKBotKOosrOG7Uu9r3n5q13nair7cgruik6ZEOusaHU2FBprKg11v+Xl9kQCjUWCkrNFJW1oijXIy8zUVTaTmFpG0WlJhQHTagOtbH3nTaUZWb2lBgpPGCg4O1WCva3kL+vmYL9OgoPnKOwxMx/JGHPSV49YQgAAAAASUVORK5CYII="
  },
  {
    "title": "LE MATCH DES HÉROS",
    "client": "WEBEDIA",
    "category": "Social Media",
    "featured": false,
    "year": "2023",
    "description": "Art direction for Le Match des Héros, a charity football match held at Stade Bollaert-Delelis in Lens to raise funds for UNICEF.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "webedia-le-match-des-heros-3",
    "size": [
      1920,
      1080
    ],
    "alt": "Broadcast frame of a football pitch and packed stand, with a webcam window in the corner.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/f5a93926b70cfc6c02293fc133e1746e826d3aef-1920x1080.png",
    "tint": [
      "#61563b",
      "#543f2c",
      "#5e812b",
      "#5d6e3b"
    ],
    "lqip": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAALCAYAAAB/Ca1DAAAACXBIWXMAAAPoAAAD6AG1e1JrAAACs0lEQVQokTXM11oaCQCA0XmQJJYIgrSBgUGGXgwhSHBBGIGRkgELBsQSQwggzULUvPK/n+63F+f2CIokIckZ7N4SoiuG22LGY1nHbVlHsX7kk32NrH2FtGWFHesqcfsqUfvKm4jtPVHbB8LWDwS33hPceoeQCgWJRVUCsSaKksXvkVFkB4rPSdznoCCbqLoNFCQDKclIzGUg6jQQEQ2EbOv4Lat4zat4TCtIm+8QznIxzgppTooZ9EKKaj5OMRtBzSXQ96Oc7MocJUQaCRelhEQ2JPLFb+fzto2kbCUubRFyGAk6jYSkDYTl9Q5PN0meBzv8HSdZDlKMzpNMO2meel+4b8cYNoL8rIa4qAQ5zvmofJIohEX2wxL/RNzshV3sRUSyETvC5DnI7TLM7Z8wi5cYiz9xxtMIs2GM5TDO4yDCvB9k9jPA+FphcObluizR/SrRynip5PyU9wOU9gIcpBWEi78ezl9kzp+36b0o9J78dB4UuncK53Mf3ek2nVsPnbGLzshJry9y1XVy3XLS1iW0loza8nJQVygdBhBOl05OH12cPLg5efzP0b2b1p1E805CX7jQ5/+TaM3cHE9kjkceGn0XlRuRyg832qWXUkdG0BcO9JmDxuSVjfrUSm3yykJtZqMxd6DfuWjeu2k+eNAfPHxbyNSHPrQrhcqFn1ovSLUd5ODIi1AZGtGGm2gjE4djM9WJheprOrNTm4nUFyL1uUh15kCbWilPtigNRNTTEFozRbO9i/4tSWE/xm4+ilDsr6D+WqM03KA82uTwLbRRndrfHE5taBMr5aGF8i8z5b4J9cpNvpWh9l3lapjn9CxDNpcluldEUAdrqL8/UhptUBoZKY9NlEabqL83KA5eGSgOjGg3Zo4vrbQvbNQ7PnKtPNqlSneaodZO8zmXJ5HX+BcagK2M+9n1fgAAAABJRU5ErkJggg=="
  },
  {
    "title": "LE MATCH DES HÉROS",
    "client": "WEBEDIA",
    "category": "Social Media",
    "featured": false,
    "year": "2023",
    "description": "Art direction for Le Match des Héros, a charity football match held at Stade Bollaert-Delelis in Lens to raise funds for UNICEF.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "webedia-le-match-des-heros-4",
    "size": [
      1920,
      1080
    ],
    "alt": "Le Match des Héros end screen in blue reading Merci d'avoir suivi.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/221701abccdafcf2321464de8e9c8d6df708e6cb-1920x1080.jpg",
    "tint": [
      "#085495",
      "#07599a",
      "#194d82",
      "#18487b"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAUGAQf/xAAiEAACAgIBAwUAAAAAAAAAAAABAgMFAAQREiExBhMUgcH/xAAVAQEBAAAAAAAAAAAAAAAAAAAFBv/EAB8RAQABBAEFAAAAAAAAAAAAAAECAAMEEQUTIjFxsf/aAAwDAQACEQMRAD8AjaCvXZqNd2jg6ECqXbgYzWq0p2Hwhrs6eVPA5zmlVZ7kcUapOwUL47EYwntt4wEe+fpQPzLWOS6CLo9FSEsEV39a31NY6UVoY2SNWRQpAHg98MibmR5d5nkbqYgck4YNfy3qS7TzS1jj4luJtr//2Q=="
  },
  {
    "title": "LIVE ASSASSIN'S CREED SHADOWS",
    "client": "AMINEMATUE",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "Promotional visual for Aminematue, one of France’s biggest streamers, highlighting his sponsored livestream for the release of Ubisoft’s Assassin’s Creed Shadows.",
    "image": "aminematue-live-assassin-s-creed-shadows",
    "size": [
      1080,
      1350
    ],
    "alt": "Poster of a red and gold armoured samurai on red for a live stream by Aminematue with Ubisoft.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/e0f4c6a95171d78848ba7d4452921014bc2faf23-1080x1350.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAUDBAYH/8QAJhAAAgEDAwIHAQAAAAAAAAAAAQIDAAQRBRIhE0EUMTIzUXFykf/EABkBAAIDAQAAAAAAAAAAAAAAAAUGAQMEB//EACIRAAICAgIABwAAAAAAAAAAAAECAAMEIRETEhUiMXGRsf/aAAwDAQACEQMRAD8A4Zo2kdRmLgNHGNzc44pleW1vIyrFDt2KCC3Gau2VxbLaydV+jbMu08As/wBfFEclte3saafFI2VKgueOO1CgrshYx2tyacfKXHQeke+vyZ1rRmYnb/BRWj8NLOS8ACpnGD5iis3Y40RGIYmM48StyD8TJW19I6NDsUqwwM9qsRpeWQSVgBGORhsUni9dONV9mD8UbFSqOAJzGzKttcWOeTITqTbiQzjJycMaKWGio6VlvmNo1r6E/9k="
  },
  {
    "title": "LIVE EA FC 27",
    "client": "AMINEMATUE",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "Promotional visual for Aminematue, one of France’s biggest streamers, highlighting his sponsored livestream with Thierry Henry for the release of EA FC 27.",
    "image": "aminematue-live-ea-fc-27",
    "size": [
      1080,
      1350
    ],
    "alt": "Green stadium poster for a live EA Sports FC 27 evening with Thierry Henry, two men in black suits.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/9008197bc93af7d8b34eac0b838cd3da1c535b09-1080x1350.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAMGBQf/xAAmEAABAwQBAwQDAAAAAAAAAAABAgMEAAUGERITITEiNFFxIzJB/8QAFgEBAQEAAAAAAAAAAAAAAAAAAwQF/8QAJBEAAAYABAcAAAAAAAAAAAAAAAECAwQREiGh4RMyNFJhcZH/2gAMAwEAAhEDEQA/AIO34Q1FuhK+jJa4lIDqO2zS5uNquFqmCPFt7BZPHkhJ2rXwabiuRCa67GuhOlcegoHXFW6cb7Ej2y4Kca/MCpttCV9lK3rkRQofkkRY6sSx8SEoQ8VnnZloIhvFipAJlsg/HeityBlrceMhty3trWPKvmikOZIvkGat6YSjJLWXshYScdx62yQslcgKV6ek4BwpEiw44hxKdPOB1XlDg9O/6d1zuwe7cran+2c+qgNS26TdjNuRHSls3L81uLVjFbIhsJQw06keFreGzRXImP0P2aKThud+gNUaZfUH83H/2Q=="
  },
  {
    "title": "NEWS POST",
    "client": "HYPE",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Visual template for media outlet Hype, designed to be colorful and eye-catching to stand out across social media platforms.",
    "image": "hype-news-post",
    "size": [
      1500,
      1800
    ],
    "alt": "Poster of a climber in a red suit on a snowy peak, announcing a documentary on Inoxtag's ascent of Everest.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/aa27769d7c1a78aa9d1cb206a096513b35c23c1f-1500x1800.jpg",
    "tint": [
      "#1a4156",
      "#607382",
      "#4719bb",
      "#562bcd"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAYABQDASIAAhEBAxEB/8QAGQABAQADAQAAAAAAAAAAAAAAAAYDBAcF/8QAJRAAAgIBAwQBBQAAAAAAAAAAAQIDBAAFERIGEzFBIQciMmJx/8QAFwEAAwEAAAAAAAAAAAAAAAAAAQMFB//EAB4RAAEEAgMBAAAAAAAAAAAAAAEAAgMRBBIFE1FS/9oADAMBAAIRAxEAPwDkq9P14zBLAzdh4uQZvZyz6D0zRepNTNW9IIxCoHNF4hj/AHIaHUxBM9ORmel2+KE+s2NJkWvRC1nIkeQsxX4IHrK7saUkNAq1OhiOpc8WQu6D6N9OfPfu2Of6gbYyJodb6xVqpC0TT8RsH57bjGIOFkp+0XwoLTa+mNEBdifuA/kG857MCaVWVzGFKEeC33b4xmtu46G7pXzE3xYXuzsxNOIiHwNzvjGMBxommtQh1M8X/9k="
  },
  {
    "title": "POP QUIZ",
    "client": "POPCORN",
    "category": "Social Media",
    "featured": true,
    "year": "2026",
    "description": "Promotional visual for the Pop Quiz show at the Paris Mondial de l'Auto, announcing its host and guest lineup while staying true to Popcorn’s branding and art direction.",
    "image": "popcorn-pop-quiz",
    "size": [
      1080,
      1350
    ],
    "alt": "Pop Quiz poster: a smiling man in a blue suit with four people behind him, for a Škoda stand at the Mondial de l'Auto.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/1bf249f75332d7bf59fe37ca077ea9a6b3f75b07-1080x1350.jpg",
    "tint": [
      "#a46d64",
      "#a75957",
      "#9f2a3d",
      "#a1293e"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAUGBAf/xAAnEAABBAIBAwMFAQAAAAAAAAADAQIEBQARBhIhUTEzYQciMkFxgf/EABgBAAIDAAAAAAAAAAAAAAAAAAQFAQIG/8QAIxEAAQMDAgcAAAAAAAAAAAAAAQACAwQRMRRRBQYSEyFB0f/aAAwDAQACEQMRAD8A2cx5KOx5XodoYQSjaWMJzftG9PGLbGeaKjB3Mx0iIbuKS1NPa9F3pNenfOY3dit3ew2gI5xmqwbOhO+8q+R0k+sqo8u0e9GIffU7sifGsFFM4hp3TsSiN5ivgqzl82hCQAz18QpWiajiSxKpHL5VcM49ybkBrC2eaM/YUajW7+MMrpT7TSOXpaA1lxv5+rf9P4Q63kcexmCYcY130Odpd/pUy15naPvaWTCkxhs6nooHuL+H+eci4vvM/qY1uvaH/cH1D7ZWrk5cozIDbKh3VBROVm/TwuGPV9cMjvOKNHBKZosF/9k="
  },
  {
    "title": "RAID TO CLAIREFONTAINE",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for Raid To Clairefontaine, a studio show hosted by Zack Nani to promote the latest Volkswagen ID model.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "image": "zack-nani-raid-to-clairefontaine-cover",
    "size": [
      1920,
      1080
    ],
    "alt": "Raid to Clairefontaine title in white and light blue on a vivid blue background, for Volkswagen ID.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/c416e88aee18d0fce6dfa4883635c8ca1c249b85-1920x1080.jpg",
    "tint": [
      "#1e1fd6",
      "#0d1b95",
      "#163ce8",
      "#103ac3"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAQDBQYH/8QAIRAAAgEEAgIDAAAAAAAAAAAAAQIDAAQFESExEhMGIlH/xAAWAQEBAQAAAAAAAAAAAAAAAAAEBQf/xAAcEQACAgMBAQAAAAAAAAAAAAABAgAEAxEhFFH/2gAMAwEAAhEDEQA/AOQ47Fy5q+XfhGhI9j8DQ/abz/xG1tk87LIQuBvYkcAmo2RUsYmUaYk7IPdV9+ih00OxuthuYmyHYOh81ICWWJ7EILXUfMaNz2aK0FrGnoX6iiheJD2Fa84M/9k="
  },
  {
    "title": "RAID TO CLAIREFONTAINE",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for Raid To Clairefontaine, a studio show hosted by Zack Nani to promote the latest Volkswagen ID model.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "zack-nani-raid-to-clairefontaine-1",
    "size": [
      1920,
      1080
    ],
    "alt": "Raid to Clairefontaine stream screen: four men on blue and a 10:00 countdown.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/b0d8f9c7464b7428000e0a3b33d655218d06568c-1920x1080.jpg",
    "tint": [
      "#89769b",
      "#243ba0",
      "#2e3778",
      "#1934b0"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAEGAwT/xAAfEAACAQQDAQEAAAAAAAAAAAACAwEABAURBhIhMUH/xAAWAQEBAQAAAAAAAAAAAAAAAAAGBAX/xAAdEQACAgIDAQAAAAAAAAAAAAABAgAEAxEFEjEh/9oADAMBAAIRAxEAPwCd5VyiwUcTk4df5FszDVPH0PPJ3UhkMyjM5Oxt2NamzSMF0173rHkhlcMi4dPdxRGzn7NLAJW9oMcAmfcY3MflKMFNqlpR232+GStYFjGTrzyK74+h9wbUm0xKd9ij3dFcPJWsRmHrSwgCPgjOoop0nD42UHcxyucnYaf/2Q=="
  },
  {
    "title": "RAID TO CLAIREFONTAINE",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for Raid To Clairefontaine, a studio show hosted by Zack Nani to promote the latest Volkswagen ID model.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "zack-nani-raid-to-clairefontaine-2",
    "size": [
      1920,
      1080
    ],
    "alt": "Blue stream layout for Raid to Clairefontaine with three empty white video windows.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/40a6159bc70197643d8dbedde01c7988cef1198a-1920x1080.jpg",
    "tint": [
      "#7d79e2",
      "#6f73b8",
      "#7c8df0",
      "#748dde"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAYHBAX/xAAhEAABAwQCAwEAAAAAAAAAAAABAgMEAAUGEQcTEhUhY//EABcBAAMBAAAAAAAAAAAAAAAAAAMEBQb/xAAfEQABAwMFAAAAAAAAAAAAAAACAAEEAxEhBRITMVL/2gAMAwEAAhEDEQA/AKBiPE2J3rGLZPuEVS5LzCVLPYR91WqXwphLbzQTb1rCt7AdNQC3ZBd2bY4lq5SkJaSAgJcICRXOfyq/dgPtpux+preSNImkZFz4v1lTRmB5TpybgNks2TmLbYq2o/SlXiVb+ne6KXEz5c5CXpkl150jXmtRJ1RR6UAhBhIrukTmvuezL//Z"
  },
  {
    "title": "RAID TO CLAIREFONTAINE",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for Raid To Clairefontaine, a studio show hosted by Zack Nani to promote the latest Volkswagen ID model.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "zack-nani-raid-to-clairefontaine-3",
    "size": [
      1920,
      1080
    ],
    "alt": "End credits for Raid to Clairefontaine on blue.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/79a5be245cd914bb5e3f4eea99a14fc4dea74fba-1920x1080.jpg",
    "tint": [
      "#2320d1",
      "#192190",
      "#243ee3",
      "#213ebf"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAUCAwQH/8QAHhAAAgEFAQEBAAAAAAAAAAAAAQIAAwQFESESMWH/xAAXAQADAQAAAAAAAAAAAAAAAAADBAUH/8QAGhEAAgMBAQAAAAAAAAAAAAAAAAECBBEDFP/aAAwDAQACEQMRAD8A5JRw9UtSd/DIe69fZozdkLsIKNvb0GTmwdbkqLHwo3yVXvO7M1u7yc3rZGjYbYqOIqLxiu/wwj22UNRUkbMIj4kAdqWn/9k="
  },
  {
    "title": "RAID TO CLAIREFONTAINE",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for Raid To Clairefontaine, a studio show hosted by Zack Nani to promote the latest Volkswagen ID model.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "zack-nani-raid-to-clairefontaine-4",
    "size": [
      1920,
      1080
    ],
    "alt": "Raid to Clairefontaine thumbnail: four men on a blue background with the title.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/9b1c54a4c977f2986de23108a8a75bd90068059b-1920x1080.jpg",
    "tint": [
      "#8c7bb4",
      "#403677",
      "#3b32a9",
      "#1c3087"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAUGBP/EACUQAAIBAwMCBwAAAAAAAAAAAAEDAgAEBgURElFhEyExMkFx0f/EABcBAAMBAAAAAAAAAAAAAAAAAAIEBQb/xAAhEQABBAEDBQAAAAAAAAAAAAABAAIDESEEBRIUQVFh8P/aAAwDAQACEQMRAD8AV6LlzsuYw61ertIymDNUhuuUgPd99qncguMbu9QSu8sigc5+I3zHLoal8PZJjUKYeSxvLiR89a2ZZePdbsi2YkO8R+Vs9XsrnTCSN9DsPGKQ9TwAFBKbfTVPgZqvxBfIiMdidhRS60nKCtoSIG/oKKaDGjDhn70ozpZLNFf/2Q=="
  },
  {
    "title": "RAID TO CLAIREFONTAINE",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for Raid To Clairefontaine, a studio show hosted by Zack Nani to promote the latest Volkswagen ID model.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "zack-nani-raid-to-clairefontaine-5",
    "size": [
      1080,
      1350
    ],
    "alt": "Raid to Clairefontaine poster: four men on blue, Thursday 22 May at 17:00.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/881d869a8a616e8182269861882e22caf3747dd3-1080x1350.jpg",
    "tint": [
      "#4b42a5",
      "#3f4388",
      "#2b4bb7",
      "#1e2c98"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAAQGBQEH/8QAKBAAAQMDAwIGAwAAAAAAAAAAAQIDBAAFEQYSITFxExQiMkFRMzRh/8QAFwEAAwEAAAAAAAAAAAAAAAAABAUGAv/EACQRAAICAgAEBwAAAAAAAAAAAAECAAMEEQUhIjESMkFhcYHw/9oADAMBAAIRAxEAPwDymytMXm7FQh+G016/CQrII+jmtjUdsDsRcpVjcYjp4QtvCcf0j6qg0lN03Ahx1XyEI5RGUrfjl0/FTE/XbsqO9FQFlhKuCrqUZ4GKos3iVz5PQNKDr6Hfn7zK1V+DqPPW5PC3vqSN6g2ce1YwcUVv3vV0CZLQ4iMrhpKT6fkCimdOViugawgMe4/CKbUvVyqbIjL0hy/oU6tyJECeNq+p7CkndNBIDnn4iVKG4BZxSLf5E96ZvH6yKo0wayAvp8QOvJYHepMT2w3LdRuB2nGUdD2orrvvNFDNw7H35YcMpp//2Q=="
  },
  {
    "title": "RAID TO CLAIREFONTAINE",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for Raid To Clairefontaine, a studio show hosted by Zack Nani to promote the latest Volkswagen ID model.\n\nDeliverables included waiting screens, overlays, LED screen graphics, end credits, and more.",
    "card": false,
    "image": "zack-nani-raid-to-clairefontaine-6",
    "size": [
      750,
      1334
    ],
    "alt": "Narrow vertical version of the Raid to Clairefontaine poster.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/d1abb8bf5e45c8b57dfab63b274ac58e78ede8a8-750x1334.jpg",
    "tint": [
      "#4c41b8",
      "#413a84",
      "#2a4ab4",
      "#202e9f"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAkABQDASIAAhEBAxEB/8QAGgABAAIDAQAAAAAAAAAAAAAAAAYHAwQFAv/EACcQAAICAQQBBAEFAAAAAAAAAAECAwQABRESIQYTIjFRFBVBQnGR/8QAGAEBAQADAAAAAAAAAAAAAAAABAYBAgP/xAAiEQACAQMEAgMAAAAAAAAAAAABAgADESEEBRITImFRscH/2gAMAwEAAhEDEQA/AKxqaRBrGoIlGKaOlz4vK5BKjMuseI149xptyOSRD7hK4XrJD4Z4XqrBW9KGaOxCZFBcjjt97fvnrWKPjf6FOqxlbIJXmze8SD5H9ZZblviDUddLyW9r/c1TTO45MbG17SrrCMJmUom6nb2jo4ye6h4rTrGAQXCEkhWT3d9nGJp6mhUUOAbH1BVO1GKm2Pc6/lMmseC1Y49Pvq3rQekX5blfvb6yr1FmSaQzTlzINyzfPeSx572qR7vR/IVRxMnZH+5rWdCsSR846cqkj+A36ww2A1PJmz+zCa7kciR+298SBJLMrcFCjv4H1jMluKSKco0roy9FXGxGMOdjqg2ER3KcztU7lqAejDYlSIntFbYHNzUNTurWUx2pkKjiOLbdYxl3TRSRiTqM3zIjad553kmd3kY9sx3JxjGcmwTHAmf/2Q=="
  },
  {
    "title": "SUR LES TRACES DU TOUR DE FRANCE",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "YouTube video assets for Zack Nani’s “Sur les Traces du Tour de France,” produced in partnership with Airbnb. The visuals were designed to reflect the app’s color palette.",
    "image": "zack-nani-sur-les-traces-du-tour-de-france-cover",
    "size": [
      3840,
      2160
    ],
    "alt": "Sur les traces du Tour de France title over a dark forest, the outline of France in neon pink.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/1d66d626e1900a1b1728fcd503f19804919b263b-3840x2160.jpg",
    "tint": [
      "#3b3f42",
      "#3e4142",
      "#212220",
      "#292922"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAYHAgX/xAAkEAABBAEDAwUAAAAAAAAAAAABAAIDBBIFBhEVISIxUWFxgf/EABcBAAMBAAAAAAAAAAAAAAAAAAABAgP/xAAYEQEBAQEBAAAAAAAAAAAAAAABAAIRE//aAAwDAQACEQMRAD8AkuyHR7iuur2rFaiyNuRkkPGXwE3artihX0uezX1io+SIEhmQ8uFDmEtiLmkg8+oWo55Xg5yPP2UnUZ4CMy9Z92MH6hcNhyaCe6Fn6NHL/9k="
  },
  {
    "title": "SUR LES TRACES DU TOUR DE FRANCE",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "YouTube video assets for Zack Nani’s “Sur les Traces du Tour de France,” produced in partnership with Airbnb. The visuals were designed to reflect the app’s color palette.",
    "card": false,
    "image": "zack-nani-sur-les-traces-du-tour-de-france-1",
    "size": [
      3840,
      2160
    ],
    "alt": "A bearded man and a woman sharing a meal at a table, captioned with a neon Zack Nani tag.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/b2cec58deef965009a94c9e6ae64603bd8c2ce1d-3840x2160.jpg",
    "tint": [
      "#7e6c5d",
      "#4c3e35",
      "#9d897d",
      "#7d6255"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAUGB//EACQQAAEDAwMEAwAAAAAAAAAAAAIBAwQABREGIVESEyIxI0Fh/8QAFgEBAQEAAAAAAAAAAAAAAAAABAAC/8QAGxEAAwACAwAAAAAAAAAAAAAAAAECEUEDEjH/2gAMAwEAAhEDEQA/AGdx0hIumlGCbCOcjqQuyZYRB5zzWYSdKPt3h1zANnGXyNd9vzmrJ+4S29P9wJDgnjGUWkMOQ67NBtw1IDHyRfuiYfqHxCcVT0J7xa3pcxHAeaEehE9Z9UVT3n4JaAyiACAOyIlFXcwuPOz/2Q=="
  },
  {
    "title": "SUR LES TRACES DU TOUR DE FRANCE",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "YouTube video assets for Zack Nani’s “Sur les Traces du Tour de France,” produced in partnership with Airbnb. The visuals were designed to reflect the app’s color palette.",
    "card": false,
    "image": "zack-nani-sur-les-traces-du-tour-de-france-2",
    "size": [
      3840,
      2160
    ],
    "alt": "Aerial view of a mountain road with the title La Planche des Belles Filles in large metallic letters.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/e37e7a9e09af83b78e16ae5761cef4c2d9300208-3840x2160.jpg",
    "tint": [
      "#5f634d",
      "#424e36",
      "#6c724d",
      "#a0a18a"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAUHBv/EACMQAAEDBAIBBQAAAAAAAAAAAAECAwQABREhBhIxBxQiQXH/xAAWAQEBAQAAAAAAAAAAAAAAAAABAAX/xAAcEQEAAgEFAAAAAAAAAAAAAAABAAIhAxESE1H/2gAMAwEAAhEDEQA/AFPAePxHGJMGQ21KtxwttZ8g/lMb/wCl8fop+3zg2r6bI+IrCcFmyfaqw+sdTrBxVKtrjkhEdx5a1rJ2STus6mqK0TJLbEn7nAb42rHRp0eQpJ0RRVlS4pKQlJwANCink+w66z//2Q=="
  },
  {
    "title": "SUR LES TRACES DU TOUR DE FRANCE",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "YouTube video assets for Zack Nani’s “Sur les Traces du Tour de France,” produced in partnership with Airbnb. The visuals were designed to reflect the app’s color palette.",
    "card": false,
    "image": "zack-nani-sur-les-traces-du-tour-de-france-3",
    "size": [
      3840,
      2160
    ],
    "alt": "Aerial view of a forest and a chalet, with a small photo card in the corner.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/2ea7802dab5d083ca8e4add864ffa49baabd1d14-3840x2160.jpg",
    "tint": [
      "#4d5e3f",
      "#647056",
      "#78875d",
      "#6d7c54"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAMEBv/EACEQAAIBBAICAwAAAAAAAAAAAAECAwAEBRESIUFxFCIx/8QAFgEBAQEAAAAAAAAAAAAAAAAAAgMF/8QAHBEAAgICAwAAAAAAAAAAAAAAAAECAxExEiFR/9oADAMBAAIRAxEAPwDLDALcXAOLvFk0vcZ/D6NMlx8+ISE3riGOVuP2Xz7rVNY21mLn40KxaXY4+DS8yonwwSYc1VeQDd6Oqy1bpEnHeSGaSCBggmcjWxsiipXsLadIZJYgzmMbOzRSd6z2LlJ+H//Z"
  },
  {
    "title": "VOYAGE PRESSE AVEC HUDA BEAUTY",
    "client": "AGENCE TALI",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "Promotional visual for Agence Tali, highlighting their press trip with cosmetics brand Huda Beauty.",
    "image": "agence-tali-voyage-presse-avec-huda-beauty",
    "size": [
      1080,
      1350
    ],
    "alt": "Collage in a spiral notebook: Voyage presse avec Huda Beauty, with photos, a phone and scissors.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/01000afee3fc4d945f08ebeda73269a05b223c05-1080x1350.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAUGBwT/xAAoEAABAwQBAwIHAAAAAAAAAAABAgMEAAUGERIHEzEhQRUzNGFzgtH/xAAWAQEBAQAAAAAAAAAAAAAAAAADAgX/xAAgEQABBQAABwAAAAAAAAAAAAABAAIDESESIzFBUXHB/9oADAMBAAIRAxEAPwDdM3ms4xDevEaPuWdNDR1y+1K8RyadltvaeU0lEd1ZbUlXoQR51S/NsvaZjx49xhBUeQ2lwBw6UCf5Ujec0dxC5JtuPstutBtLq1KTvt8vWobMQ/hyvXRaEMDTGbFu7LaPjYiEsOoUtSDrkB5orrsK1y7RFkSmm0vuoC1hI9NkUUhwrPWZ9c4qWG4FxZSpckOdoNkDiUn3IqbxHG15NLS6022wYxHe57PcB9qvur/00D8ho6V/MuP60pZyrJxLEXAmVp1v1VaFOQEiO0klCfFFNVeaKClFjwv/2Q=="
  },
  {
    "title": "ZACK EN ROUE LIBRE SAISON 9",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": true,
    "year": "2025",
    "description": "Art direction for ZACK EN ROUE LIBRE, Zack Nani’s studio podcast featuring interviews with a range of personalities. The goal was to refresh the show’s visual identity for the new season while preserving the color palette of previous seasons.\n\nDeliverables included a waiting screen, end credits, overlays, and promotional visuals for social media.",
    "image": "zack-nani-zack-en-roue-libre-saison-9-cover",
    "size": [
      1920,
      1080
    ],
    "alt": "Zack en Roue Libre title in white on a red swirling background.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/7b7cdf4bd90d013f6ced3fb05db801558f29c950-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGgAAAQUBAAAAAAAAAAAAAAAAAAECAwQGB//EACAQAAEEAgEFAAAAAAAAAAAAAAEAAgMEBRETBhIhMVH/xAAWAQEBAQAAAAAAAAAAAAAAAAAFBgf/xAAdEQACAgEFAAAAAAAAAAAAAAAAAQIRBAMGEiFB/9oADAMBAAIRAxEAPwDntHDV8tb4LNptWMtJ5CqWc6Jx9GlasxZmOZ0bdtYANvPxPuEthcQdHSx9maR0jg55I2gcKbqjWdzYsHqKfJq/OiCKM9nlCVpOvaEkSNJH/9k="
  },
  {
    "title": "ZACK EN ROUE LIBRE SAISON 9",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for ZACK EN ROUE LIBRE, Zack Nani’s studio podcast featuring interviews with a range of personalities. The goal was to refresh the show’s visual identity for the new season while preserving the color palette of previous seasons.\n\nDeliverables included a waiting screen, end credits, overlays, and promotional visuals for social media.",
    "card": false,
    "image": "zack-nani-zack-en-roue-libre-saison-9-1",
    "size": [
      1920,
      1080
    ],
    "alt": "Zack en Roue Libre stream screen in red: a woman and a bearded man, Kaatsup, and a 04:55 countdown.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/c5d941cdd3d47f4ee4f61c4225df45526d7d27c3-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAYHAwX/xAAiEAACAgICAgIDAAAAAAAAAAABAgMEAAURIRITBiIxQVH/xAAXAQADAQAAAAAAAAAAAAAAAAAAAQUG/8QAIREAAQIEBwAAAAAAAAAAAAAAAQACAwQSIQUREyIxQYH/2gAMAwEAAhEDEQA/AJW9igmupWI4vbY9jJIiMB5Lx1nY1WroXKButJTCy9CKfspk6ACGMr0f6Me/glKvaFgWIlkAXkeWTIzQzKnlbWR1ZmG8uO09epW3etgobB4Y7Ucqn7cx/gc/rDNNnFGl+ZVUABjwMMYmLXQcHItUv//Z"
  },
  {
    "title": "ZACK EN ROUE LIBRE SAISON 9",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for ZACK EN ROUE LIBRE, Zack Nani’s studio podcast featuring interviews with a range of personalities. The goal was to refresh the show’s visual identity for the new season while preserving the color palette of previous seasons.\n\nDeliverables included a waiting screen, end credits, overlays, and promotional visuals for social media.",
    "card": false,
    "image": "zack-nani-zack-en-roue-libre-saison-9-2",
    "size": [
      1920,
      1080
    ],
    "alt": "Red end screen for Zack en Roue Libre with a video window and credits.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/8eed7f9f9162f38e1397ecda763bfafd8c657fd1-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAYCAwQF/8QAIRAAAQQCAgIDAAAAAAAAAAAAAQACAwQFERIhEyIxMkH/xAAWAQEBAQAAAAAAAAAAAAAAAAAEAgb/xAAeEQACAgICAwAAAAAAAAAAAAABAgARAwQSITFBUf/aAAwDAQACEQMRAD8AQMnjq8nms18cII+Ww8H6hcOnaEzpWB49SeJclyXL5CaMxS25nRn5aXdFTqkuIBJ0T2hOqBKYd/Zp9LPsnLauePsX5lM8j3zPLyN7/ELbYrxCQ6YEKBkEQ2oxN9T/2Q=="
  },
  {
    "title": "ZACK EN ROUE LIBRE SAISON 9",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for ZACK EN ROUE LIBRE, Zack Nani’s studio podcast featuring interviews with a range of personalities. The goal was to refresh the show’s visual identity for the new season while preserving the color palette of previous seasons.\n\nDeliverables included a waiting screen, end credits, overlays, and promotional visuals for social media.",
    "card": false,
    "image": "zack-nani-zack-en-roue-libre-saison-9-3",
    "size": [
      1280,
      720
    ],
    "alt": "Zack en Roue Libre thumbnail in red: a woman at a microphone and a bearded man, with the name Kaatsup.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/10b79458816668578fb13d328dc2e2771d0faf0c-1280x720.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAUGAwf/xAAhEAABBAICAgMAAAAAAAAAAAABAgMEBQAREkEGMmGRsf/EABcBAAMBAAAAAAAAAAAAAAAAAAMEBQb/xAAgEQABAwIHAAAAAAAAAAAAAAABAAIDETEEBRQiMkGR/9oADAMBAAIRAxEAPwDnheqbCBWR48Vx2SlRXKLfsR8ZhdU0ERy9FrbFrgoKWpzWgjvJTxedJhz1ORnS2sp1sAH9yksbyyegvodlrUlY0oaA2PrJ5BjNBZaQPdijuulU5Va+8F17TrbPEDTitkns4YvaA4DDCaiMdFPNyl9OQ8X/2Q=="
  },
  {
    "title": "ZACK EN ROUE LIBRE SAISON 9",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for ZACK EN ROUE LIBRE, Zack Nani’s studio podcast featuring interviews with a range of personalities. The goal was to refresh the show’s visual identity for the new season while preserving the color palette of previous seasons.\n\nDeliverables included a waiting screen, end credits, overlays, and promotional visuals for social media.",
    "card": false,
    "image": "zack-nani-zack-en-roue-libre-saison-9-4",
    "size": [
      1080,
      1350
    ],
    "alt": "Zack en Roue Libre poster in red: a woman and a bearded man, Tuesday 1 October at 18:00.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/25acb9305072e26267215470143843286cd26160-1080x1350.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAYCBQcD/8QAKRAAAgEEAgACCwAAAAAAAAAAAQIDAAQFEQYhE0ESFBUjMTIzUWFxcv/EABcBAAMBAAAAAAAAAAAAAAAAAAQFBgP/xAAhEQABAwQBBQAAAAAAAAAAAAABAAIEAwUREiEGFDEyUf/aAAwDAQACEQMRAD8AyuwtbBsoTmRKLNVO/CHe66Zq34icfdSY+W49YC+5U/f81YYCbwuR2qXEbPC/bICNlSKpfaQxc2Yt0xoeGSVlUyJsxjyG6XxdtBkKtvr6Lpbgx3AS1AHaMEjuiopJod9d0Vvylw1wmDiGfisp5GyFu9ySAEbfagU2XHK7U2k6wY/0jIDpSvW9edZxiPnb9U02n0z/ADQsh2pymVvt9OR7lKzWkzsWKHZO/hRTIKKH71/xUo6ajY8lf//Z"
  },
  {
    "title": "ZACK EN ROUE LIBRE SAISON 9",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for ZACK EN ROUE LIBRE, Zack Nani’s studio podcast featuring interviews with a range of personalities. The goal was to refresh the show’s visual identity for the new season while preserving the color palette of previous seasons.\n\nDeliverables included a waiting screen, end credits, overlays, and promotional visuals for social media.",
    "card": false,
    "image": "zack-nani-zack-en-roue-libre-saison-9-5",
    "size": [
      750,
      1334
    ],
    "alt": "Narrow vertical version of the Zack en Roue Libre poster.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/0a5a96c598f6c71779847ca1acabb93ab439fa66-750x1334.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAkABQDASIAAhEBAxEB/8QAGQABAAMBAQAAAAAAAAAAAAAAAAQFBgcB/8QAJRAAAgIBAwMEAwAAAAAAAAAAAQIDBAAFERIGITETQVFxByJh/8QAGAEAAwEBAAAAAAAAAAAAAAAAAwQGAQX/xAAgEQACAwACAQUAAAAAAAAAAAABAgADEQUSUQQUMTKR/9oADAMBAAIRAxEAPwDkOkdO2devPXp+kpjXk3NuO4yVe/Hmq14rEvKtwhQuxD79h7feWuh6G2qPZhpSWY7ohZ1aJuIJHgHIfSdCfWpLkGo69NVCEq0RYkt84hRYvTTKnla29yyL8CYYMGAPEDGTNRpJSvT14plmSNyokHhh84w+iIdWmo6R6lqUNWnnmu2aLvGV5Igdd9vjM9HUltjUrVK6FWuxk5OeLSgn2/uX3RK6HZpytq4T1vUPlSd127Zqo06XiVt6sbRbk7BD+2D7rWcCwbmy9izHdnJ0WSReXnGWlmzpwszGCi6xlyVHPwMYbuniaKrxK/Tu2/bL6qeQAYAj7OMYj6kkSm4lFOaJ6KsJ3PAYxjOcWPmWQqTPqPyf/9k="
  },
  {
    "title": "ZACK EN ROUE LIBRE SAISON 9",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for ZACK EN ROUE LIBRE, Zack Nani’s studio podcast featuring interviews with a range of personalities. The goal was to refresh the show’s visual identity for the new season while preserving the color palette of previous seasons.\n\nDeliverables included a waiting screen, end credits, overlays, and promotional visuals for social media.",
    "card": false,
    "image": "zack-nani-zack-en-roue-libre-saison-9-6",
    "size": [
      1400,
      1400
    ],
    "alt": "Square Zack en Roue Libre cover in red: a woman and a bearded man above the name Kaatsup.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/4fa6c56cbdbeafa4b282fadf7bf5487fa66c6ba5-1400x1400.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGAABAAMBAAAAAAAAAAAAAAAAAAQFBgf/xAAkEAACAQQCAQQDAAAAAAAAAAABAwIABAURBhITIjFRYSGB4f/EABgBAAIDAAAAAAAAAAAAAAAAAAUGAgME/8QAIBEAAQQCAQUAAAAAAAAAAAAAAQACAwQRIQUSFCMxQf/aAAwDAQACEQMRAD8A5bHEOyCnMs2LLlQLPHKO+wFVOG47kc5BzLVa+kDok6j+firfjN1l0XTLjFK8ipAqkSPb51U2fHMxjiJYtrXSdI+SIj10TQ2LxNwcJsvWO9sOc06+LGztHoZJTI6nA9SPulWjTJbZwuAQ6JImJe+6VSZpM+kfj42qWAkqdwjOXWPx81pimUe5l647Oz+60yuT3/rmAgSJJ2If2lKlOBkpZojLtrFPnK4exzT2ZORlI/dKUrKSU9Ma3pGl/9k="
  },
  {
    "title": "ZEVENT 2025",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for Zack Nani at ZEVENT 2025, a charity event that brought together some of France’s biggest streamers.\n\nDeliverables included a waiting screen, overlays, and promotional visuals, including donation goal graphics.",
    "image": "zack-nani-zevent-2025-cover",
    "size": [
      1920,
      1080
    ],
    "alt": "ZEvent 25 title in white on dark green with neon green leaves.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/11218cccd37054677f1fcd8c6e0ca29451b8c15f-1920x1080.jpg",
    "tint": [
      "#0b3a1a",
      "#103722",
      "#18251e",
      "#234f39"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAgMAAAAAAAAAAAAAAAAAAAUEBgf/xAAhEAABBAICAgMAAAAAAAAAAAABAAIDBAUhEVEGEjFhcf/EABcBAAMBAAAAAAAAAAAAAAAAAAIDBAb/xAAcEQACAgIDAAAAAAAAAAAAAAABAgADESESMUH/2gAMAwEAAhEDEQA/AMKwMMOauPhs5CGiwN9hJL8H6Te14hj4ar5xn6c7mjkRsB9nHpU2IBs/AAA6T6g0a0ECqANSWulQuRJFKtI2ABo1z0hPK+oWfiEhu5mbbzzOvZ//2Q=="
  },
  {
    "title": "ZEVENT 2025",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for Zack Nani at ZEVENT 2025, a charity event that brought together some of France’s biggest streamers.\n\nDeliverables included a waiting screen, overlays, and promotional visuals, including donation goal graphics.",
    "card": false,
    "image": "zack-nani-zevent-2025-1",
    "size": [
      1920,
      1080
    ],
    "alt": "ZEvent stream screen: a smiling bearded man in a cap and a 10:00 countdown on dark green.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/beb85cb9a78050ba9fef2790fb57acc48549a9e1-1920x1080.jpg",
    "tint": [
      "#282f2b",
      "#26432c",
      "#1c6034",
      "#194334"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAQHBv/EACIQAAEEAgEEAwAAAAAAAAAAAAIBAwQRAAUGEhQxcSJB0f/EABcBAAMBAAAAAAAAAAAAAAAAAAIDBAX/xAAfEQACAgIBBQAAAAAAAAAAAAABAwACBBEFEhMxQWH/2gAMAwEAAhEDEQA/AI9xiDodhrWCd077ro/Bw+4QeovWLkOvibxSbiKxAaWiZM+q195RdVxrTpGRUgt3V+V/czHN9fFhFHSKwLaEVrX3kysirbdAEwsTmVZjgmlSD916iUwIc19X4bCNMl4HDCMZAyIitJXisMPtRDiyzLW35M//2Q=="
  },
  {
    "title": "ZEVENT 2025",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for Zack Nani at ZEVENT 2025, a charity event that brought together some of France’s biggest streamers.\n\nDeliverables included a waiting screen, overlays, and promotional visuals, including donation goal graphics.",
    "card": false,
    "image": "zack-nani-zevent-2025-2",
    "size": [
      1920,
      1080
    ],
    "alt": "ZEvent screen reading Jour 1, with a smiling bearded man on dark green.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/354abb10be7fb4c39e7bd691e2ec19fef7a1ffe4-1920x1080.jpg",
    "tint": [
      "#343f39",
      "#344d38",
      "#202824",
      "#123727"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAUGAwf/xAAiEAABBAICAQUAAAAAAAAAAAABAgMEBQARBiESExQiUWH/xAAXAQADAQAAAAAAAAAAAAAAAAABAwQF/8QAGhEAAgMBAQAAAAAAAAAAAAAAAQIAETEDIf/aAAwDAQACEQMRAD8A5VQ8e4bbRWVmXYKfAHraAAB/N5rY1XFqWW0qEJMktq8nEvkaI+usgKXt5A2dEjYBygsUgSAgD4jfWCr8k7mmCLuxxJk19g77iNHbjNkaDYB6wxE24tKdBWhhiCkxuoZ3LXpn/9k="
  },
  {
    "title": "ZEVENT 2025",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for Zack Nani at ZEVENT 2025, a charity event that brought together some of France’s biggest streamers.\n\nDeliverables included a waiting screen, overlays, and promotional visuals, including donation goal graphics.",
    "card": false,
    "image": "zack-nani-zevent-2025-3",
    "size": [
      1920,
      1080
    ],
    "alt": "Dark green ZEvent stream layout with an empty white video window.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/5869d6c8ccda9fb0a625f87e025f605a45c492fb-1920x1080.jpg",
    "tint": [
      "#acc1b4",
      "#8ba497",
      "#9b9e9c",
      "#a5bfb4"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAcIBf/EACYQAAEDAwMCBwAAAAAAAAAAAAIBAwUABAYHESESkRMxQURRYZL/xAAWAQEBAQAAAAAAAAAAAAAAAAACAQX/xAAaEQACAgMAAAAAAAAAAAAAAAAAAQIhAxIi/9oADAMBAAIRAxEAPwChsXjLB7Ho9w7VkiJkVVVH6rTWFjV9mx+EqPIPUfLmrS3ZbnLkWwBBEekeE7UzNO80yKRmDavZR55tG1XpJB8+1QCaVC71ZxW/LPpU7eMdVknNwUQ4VNvSim5l0jdOSqEbyqvhjzsnytFDUxMsO3Z//9k="
  },
  {
    "title": "ZEVENT 2025",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for Zack Nani at ZEVENT 2025, a charity event that brought together some of France’s biggest streamers.\n\nDeliverables included a waiting screen, overlays, and promotional visuals, including donation goal graphics.",
    "card": false,
    "image": "zack-nani-zevent-2025-4",
    "size": [
      1920,
      1080
    ],
    "alt": "ZEvent pause screen reading Stream en pause, je reviens vite.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/0ac948b88f6a4b51a0995f3a8f173235fa025536-1920x1080.jpg",
    "tint": [
      "#063615",
      "#0b311d",
      "#102318",
      "#184e31"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAgMAAAAAAAAAAAAAAAAAAAUDBAf/xAAfEAABBAMBAAMAAAAAAAAAAAABAAIDBBESITEFUZH/xAAWAQEBAQAAAAAAAAAAAAAAAAADBAb/xAAaEQABBQEAAAAAAAAAAAAAAAACAAEDERIx/9oADAMBAAIRAxEAPwDBazG3YRLJbhiaTjVx7+KUfCwOGwuxPJ8CSRgNnw0YCfUGjnEYhXFGEFNoXpWqtSSKLQakA+hCdQchZj6QhLqzck77df/Z"
  },
  {
    "title": "ZEVENT 2025",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for Zack Nani at ZEVENT 2025, a charity event that brought together some of France’s biggest streamers.\n\nDeliverables included a waiting screen, overlays, and promotional visuals, including donation goal graphics.",
    "card": false,
    "image": "zack-nani-zevent-2025-5",
    "size": [
      1920,
      1080
    ],
    "alt": "ZEvent donation goals screen: a bearded man touching his cheek beside a list of goals.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/0e05d60800053ae65aed1dad3e761d15b2bb6b9a-1920x1080.jpg",
    "tint": [
      "#18261d",
      "#2e3f2e",
      "#16632e",
      "#295244"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAMHAgb/xAAkEAABAwQBAwUAAAAAAAAAAAABAgMRAAQFEgYTMUEUFSFR0f/EABUBAQEAAAAAAAAAAAAAAAAAAAQF/8QAHxEAAQMEAwEAAAAAAAAAAAAAAwABAgQFERITMUFh/9oADAMBAAIRAxEAPwCKXtutJTbhw6tpESB9VvjePdezlvo2leh3VvAED5qgew4zcn0qZjypX7XMcpbTjr+3ash0W3AAsJPcTRAHiZ9G7UK33gVTKI9Xzj3HiZmFs5G+XcIt2WgRER3jzRT3EJSrVKQAAIopPCzIJ6uUiSf6v//Z"
  },
  {
    "title": "ZEVENT 2025",
    "client": "ZACK NANI",
    "category": "Social Media",
    "featured": false,
    "year": "2025",
    "description": "Art direction for Zack Nani at ZEVENT 2025, a charity event that brought together some of France’s biggest streamers.\n\nDeliverables included a waiting screen, overlays, and promotional visuals, including donation goal graphics.",
    "card": false,
    "image": "zack-nani-zevent-2025-6",
    "size": [
      750,
      1334
    ],
    "alt": "Vertical ZEvent donation goals poster with a bearded man and a list of goals.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/cc09c1dd21890a22672675f8b0baab875eddc0c8-750x1334.jpg",
    "tint": [
      "#2b2725",
      "#2d382f",
      "#1b692f",
      "#125527"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAkABQDASIAAhEBAxEB/8QAGgABAAIDAQAAAAAAAAAAAAAAAAQFAgYIB//EACsQAAEDAwMCAwkAAAAAAAAAAAEAAgMEBRESITEGYRVRcRMWIiQ0QoGSof/EABkBAAMAAwAAAAAAAAAAAAAAAAECAwQGB//EACARAAICAQQDAQAAAAAAAAAAAAABAgMREjJRkRMhMVL/2gAMAwEAAhEDEQA/AOeelhbGXAG9QSzUxbjTG7BB81tNy91G0UgobfVCqIw1z5NgfPCp+lqWJt4pXVAY+PVu07/xb51zPbKqjpxFTtZVN+LMYAGnvhTlLDSC6tUHYn8PM205xwivx7EDDYxjuibLMLyz/JJ6Ub4dN4lWU7ZMRExRH7ieFBe+dpc8QujMhJkaTkc8BSqmrh0UzRK3aFoODwVRXitw7Qx0jmEctKFbTWpj02uylZRPFcwDDmgHsi1QSEcMk/KKnofS+TqB1mt2dqOAejAsXWe3kfSQ/oERaUpy5ONRvsxufZmyzW0NHyVOfWMIiJXOXJJ3WZ3Ps//Z"
  },
  {
    "title": "24H À BURNLEY",
    "client": "ZACK NANI",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "Youtube thumbnail for Zack Nani's 24 hours vlog at Burnley, featuring Lesley Ugochukwu and Burnley’s French-speaking players.",
    "image": "zack-nani-24h-a-burnley",
    "size": [
      1920,
      1080
    ],
    "alt": "A bearded man holding a Premier League ball in front of Burnley's training centre, with a player behind him.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/4ed6e4c349802de464c75fd28ccab43d3ea089a8-1920x1080.jpg",
    "tint": [
      "#657ba1",
      "#6b4973",
      "#af96a8",
      "#7c8436"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAgMAAAAAAAAAAAAAAAAAAAcEBQj/xAAjEAACAQMEAQUAAAAAAAAAAAABAgMABAUREiExBhMiMmGh/8QAFgEBAQEAAAAAAAAAAAAAAAAAAwIG/8QAIREAAQQCAAcAAAAAAAAAAAAAAQACAxEEIQUSFkFRU5H/2gAMAwEAAhEDEQA/AIWZ1bP3LPhbuHJuupHYAP5VI1vkJbnaLO49KMEuo9qn6rQXnaqmOSdVAm1+YHNK5765kldXlJGzXkDuozM+bFicGuJF7F+UxiiZGJ+QWBQ12CXN3ZzyS7lhkQacLsPFFMESyKAAx6orN9SP9Y+pBxd41S//2Q=="
  },
  {
    "title": "24H AVEC AOUAR",
    "client": "ZACK NANI",
    "category": "Thumbnails",
    "featured": false,
    "year": "2025",
    "description": "Youtube thumbnail for Zack Nani's 24 hours with Houssem Aouar, in Saudi Arabia.",
    "image": "zack-nani-24h-avec-aouar",
    "size": [
      1920,
      1080
    ],
    "alt": "Two men standing arms crossed on a seafront lined with palm trees, one in a yellow and black football shirt.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/bf94900b241fff955f0df114f183369929e147b0-1920x1080.jpg",
    "tint": [
      "#719fad",
      "#819186",
      "#b49c79",
      "#beab99"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAUEBgcI/8QAJBAAAQQCAQIHAAAAAAAAAAAAAgEDBAUAERIGIRMiIzEyQVH/xAAWAQEBAQAAAAAAAAAAAAAAAAAEAgP/xAAdEQACAgIDAQAAAAAAAAAAAAABAgADBBEhMVFh/9oADAMBAAIRAxEAPwBp04+zX0ztaTRuypBaMSTsiZZR6YlV141LapWziMxuYO8u6Fr46xALhOXdQ+a7dMvMX73zabV5xmMXhko+nvCpkW2Oxsbqbrh10oERRpvk53tnY1hPefKMKEq6VB9kXDIt8AtXc5G04orqkqIv2uGBNmzzLGEnk//Z"
  },
  {
    "title": "BILAN DE LA KAZDALERIE",
    "client": "ZACK NANI",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnail for Zack Nani’s video recapping his brand’s journey, La Kazdalerie.",
    "image": "zack-nani-bilan-de-la-kazdalerie",
    "size": [
      1920,
      1080
    ],
    "alt": "A bearded man pointing at a chart on a clipboard in front of a Kazdalerie restaurant, with sandwiches and fries.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/11009d032a6298d5b775a986151e1ca4595d2fb2-1920x1080.jpg",
    "tint": [
      "#499487",
      "#6d9aab",
      "#bc9c79",
      "#b26961"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAUGBAf/xAAkEAABBAIBAgcAAAAAAAAAAAACAQMEEQAFBiFBBxITFCMxUf/EABcBAAMBAAAAAAAAAAAAAAAAAAIDBAb/xAAiEQABBAECBwAAAAAAAAAAAAABAAIDBBEhQQUGEhMxgdH/2gAMAwEAAhEDEQA/AM3GXHYgtRjgvNEq15+oqV/vbHnKhHVaUntrCQ2zNB9Iu69l6ZXTBT3YFSWq3jnkUZmTr9ckhoHEN4RJCG7Ssjq35nMe0HGEUnAqzJY3gb+9FyfS820cTXtsvNjHIb+MBtETDIbxHgRYHLpseGyLLIqioA/SYYsX5mjpB8LYN5dozDuOzk67fF//2Q=="
  },
  {
    "title": "COMMENT PERCER EN 6 MOIS",
    "client": "WRLD MAG",
    "category": "Thumbnails",
    "featured": false,
    "year": "2022",
    "description": "YouTube thumbnail for WRLD MAG, a media outlet, for a video exploring industry plants in the American music industry.",
    "image": "wrld-mag-comment-percer-en-6-mois",
    "size": [
      1280,
      720
    ],
    "alt": "Bright collage of three pop stars in coloured frames, in pink and orange.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/723a543d5c8754298d7dc333a0219b7a1e7073ff-1280x720.jpg",
    "tint": [
      "#e26999",
      "#d6a350",
      "#c58184",
      "#8f7853"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAYHCP/EACEQAAICAwACAgMAAAAAAAAAAAIDAQQABREHMQZBEhQh/8QAFgEBAQEAAAAAAAAAAAAAAAAABgQF/8QAIBEAAgIBAwUAAAAAAAAAAAAAAQIABBEDBXETFCFBUf/aAAwDAQACEQMRAD8AbF0Er1C7thJAqFycs+uYpeNl6+la3N8XRSVYZxQtLkHz2UY0E9p+Pb4GZEAwHImfXfeR/fMNnyPV1jLqArT+IfUZDZHdDpsfBMSWrjOWY+icTSutZrm0EM/YB0kPZOC7HcMj1NzK9VS0mQBAxwYn+YYc1qiLqFQBjiZY3P7nPM//2Q=="
  },
  {
    "title": "CONTROL GEEK #6",
    "client": "JOURNAL DU GEEK",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "Thumbnail for episode 6 of Journal du Geek's Control Geek podcast.",
    "image": "journal-du-geek-control-geek-6",
    "size": [
      1920,
      1080
    ],
    "alt": "Purple thumbnail titled GTA VI / The Witcher: qui est le plus fort? Two characters face off.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/27ee9e54eaa4a46268369c7df7b65e765d2fbb42-1920x1080.jpg",
    "tint": [
      "#bc60b2",
      "#ab4e9a",
      "#8a4078",
      "#d036b0"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAIDBQYH/8QAIhAAAgICAgAHAAAAAAAAAAAAAQIDBAAhBREGEhQxQUJR/8QAFQEBAQAAAAAAAAAAAAAAAAAABQb/xAAbEQACAwEBAQAAAAAAAAAAAAABAgADEQQhBf/aAAwDAQACEQMRAD8Ahr83bjgrQyRtYq+xtLtTl/yV+rcSA+lQFYz0VXsPrOJUuSuR9RJYkEYOl71mpk5O6kShLMgAGuvjGEV/Qx3ZY0c1gOO26YvJeGZLdt5kjESn6nWGKb1mQ+Z53Y/pOGMpxVBQCJRL8agj0T//2Q=="
  },
  {
    "title": "EWC LOL 2026",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnail templates for replays of Karmine Corp’s matches during the League of Legends Esports World Cup qualifiers.",
    "image": "karmine-corp-ewc-lol-2026-cover",
    "size": [
      1920,
      1080
    ],
    "alt": "Orange and red thumbnail for an Esports World Cup League of Legends game: a player with Karmine Corp and SK logos.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/db7de8333cf6f422dc3ab3125e1de003171ef883-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAUBAwYH/8QAIxAAAgIBAwMFAAAAAAAAAAAAAQIDBAAFBhEhIjESFDJhof/EABUBAQEAAAAAAAAAAAAAAAAAAAYF/8QAHBEBAAICAwEAAAAAAAAAAAAAAQACAxIRITGh/9oADAMBAAIRAxEAPwDneoXo7VKlYrGwls8lww7T9jGIigbZde5ZU+4mtEc8eFGKtiO0+r0YJj64QzcK3UZq9/wRQaxFUhQJWTgrGPiOR1w9fUsgeEf4drlRfVZXVpUzCClsup8Er+YZFbshVV6ADxhkW3PPd35EBgx161J//9k="
  },
  {
    "title": "EWC LOL 2026",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnail templates for replays of Karmine Corp’s matches during the League of Legends Esports World Cup qualifiers.",
    "card": false,
    "image": "karmine-corp-ewc-lol-2026-1",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/f599520ad17b2a094520814d7e48673097d15138-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAUHAgb/xAAlEAACAgEDBAEFAAAAAAAAAAABAgMEAAUREgYTIVEVIjEyQaH/xAAVAQEBAAAAAAAAAAAAAAAAAAAFBv/EAB0RAAIDAAIDAAAAAAAAAAAAAAECAAMSESFBcaH/2gAMAwEAAhEDEQA/AJ1fvw26VKzWewtrc8w34nb1jJKGlW+jYdTngKaibJRnJ8sB6zmNLkd/j43O6K52Hrc5UOr6VeOLT4EiVYVhRgg8Dc/c4BbmtSw9S7pLWlUbySYoqU6nZHC2XX9Ep/MMxMezwSL6V4jwMMFyzd7PyUgorA4yJ//Z"
  },
  {
    "title": "EWC LOL 2026",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnail templates for replays of Karmine Corp’s matches during the League of Legends Esports World Cup qualifiers.",
    "card": false,
    "image": "karmine-corp-ewc-lol-2026-2",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/ed30b3fa3871e70ebd3bb7cfde8ef6be6ce3b140-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAQGAwX/xAAiEAACAgIBBAMBAAAAAAAAAAABAgMEAAUREiExQQYTMnH/xAAVAQEBAAAAAAAAAAAAAAAAAAAGBf/EABwRAAIDAQADAAAAAAAAAAAAAAECAAMhERKBof/aAAwDAQACEQMRAD8AiI433a6xtetlbcrMGLjhCB5IOK7KDV2LDSx9TTRSCLqU8huPJzj0tvfSlXhS1IscSuqKD+QfOa/HSVhi49uTkN0UAlcyOaWexlR9BPfctKtOp9Q6LZdfRZe/8wxqqirWj4UDthh1nPdY/ImFNa54if/Z"
  },
  {
    "title": "FORMATIONS TACTIQUES",
    "client": "EA SPORTS",
    "category": "Thumbnails",
    "featured": false,
    "year": "2023",
    "description": "Thumbnail for EA Sports on the tactical formations of EA Sports FC 24. We followed the game’s art direction for this thumbnail, created for the EA Sports France YouTube channel.",
    "image": "ea-sports-formations-tactiques",
    "size": [
      1920,
      1080
    ],
    "alt": "Thumbnail titled Formations tactiques: two men beside a tactics board from EA Sports FC 24.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/004fae77d92de585af541fff275670582266d0df-1920x1080.jpg",
    "tint": [
      "#477e50",
      "#31423b",
      "#86776c",
      "#295840"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAUHA//EACEQAAIBBAICAwAAAAAAAAAAAAECAwAEBRESITFhBiJB/8QAFgEBAQEAAAAAAAAAAAAAAAAAAwIG/8QAHhEAAgICAgMAAAAAAAAAAAAAAQIAAxExBRIhQcH/2gAMAwEAAhEDEQA/AEKWi4+7zErwlo4GJJB0ZPfup47CLJG5hSRSW5LyXzs1U4ZGXaBjxPLo1PfldzNNnUjkclFUELrQFDUAPIhWPU2DUvX7rceJYSXyLNJGhOtdUVhiZZDZj7nyf2ioLnMy9/K2JYyj0Z//2Q=="
  },
  {
    "title": "IOS 16",
    "client": "BRANDON LE PROKTOR",
    "category": "Thumbnails",
    "featured": false,
    "year": "2022",
    "description": "Youtube Thumbnail for Brandon's review of iOS 16. The goal was to evoke Apple’s minimalist aesthetic through the thumbnail.",
    "image": "brandon-le-proktor-ios-16",
    "size": [
      1280,
      720
    ],
    "alt": "An iPhone showing iOS 16 surrounded by floating app icons, on white.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/111c7fc7716d17b0207077e87e270a1bacbaae80-1280x720.jpg",
    "tint": [
      "#cdd6de",
      "#cad3d6",
      "#bcd8d3",
      "#d6ccb9"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAUGAwf/xAAkEAACAgIBAwQDAAAAAAAAAAACAwEEAAUGERITFiFBUTFhof/EABcBAAMBAAAAAAAAAAAAAAAAAAEDBQb/xAAgEQACAQQBBQAAAAAAAAAAAAABAgMAERIxBQYhUWFx/9oADAMBAAIRAxEAPwDuL3eqNRsipbFq1vX4hWPsaT+8kkOZo+NN1TWOtko4MmQ2e4pj+5a1tbUo6buqIFRMaJHIzPUp/eKuLaiiHMdpZGvHmIp6lJTMfj6memF5MpARoWuPIpEF8Wjbdt+zTC0jk+xCta1dxFSuxIT4mD1mJ+cMx2OxtruNBbzEYn2iPjDM/J1FCrFcD2+VZTipCoOVf//Z"
  },
  {
    "title": "KARMINE LIFE #2",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": true,
    "year": "2026",
    "description": "YouTube thumbnails for episode 2 of Karmine Corp’s Karmine Life vlog series. A/B testing with different thumbnail concepts.",
    "image": "karmine-corp-karmine-life-2-cover",
    "size": [
      1920,
      1080
    ],
    "alt": "Blue Karmine Life thumbnail: players facing each other around a trophy.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/a6a88db277228a4309dfef428303d7764b78c06d-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAUHAgb/xAAiEAACAgICAgIDAAAAAAAAAAABAgMEABEFBhMhEjFBUWH/xAAVAQEBAAAAAAAAAAAAAAAAAAAFBv/EAB4RAAEEAwADAAAAAAAAAAAAAAEAAgMEERORBRIh/9oADAMBAAIRAxEAPwBJU6xw6IgqERTNpT8jsMf7nQ9l4DjZKFZqAjggjbxzOjbJOPZ+PqLypArx60D9fnNz0qyoqiBAp2SAPROVMdXVHrZI4Aqdlu75GyOjbkcKmF7qXXLFhpG8kLH0yrsgn94ZX6nF0hAuq0fsb+sMPNCsDjLuhKDyVk/fVvCv/9k="
  },
  {
    "title": "KARMINE LIFE #2",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnails for episode 2 of Karmine Corp’s Karmine Life vlog series. A/B testing with different thumbnail concepts.",
    "card": false,
    "image": "karmine-corp-karmine-life-2-1",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/28f61b268970055c4e67df569bb4802ffea2effb-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAgMAAAAAAAAAAAAAAAAAAAcEBQb/xAAgEAACAgICAwEBAAAAAAAAAAABAgMEABEFMQYTIRJB/8QAFgEBAQEAAAAAAAAAAAAAAAAABgQF/8QAIBEAAgIBAwUAAAAAAAAAAAAAAgMBEQAEIVEiMUFxof/aAAwDAQACEQMRAD8AykfiFKFJDbSR7yydodgDeW3O8J46bFKpWrSLBpvbJr6xPWMyelWi5ek8cKBnUljrv5/cirDFLwDGSNCTMfv5G+8ViQLElb0d3vzt8w9OuZFMqOiI8d6594h7/iE1a9YjrAekOSmm38wx0LSrktuJezhmkjVLQsVQN1FZAete0pOKi8//2Q=="
  },
  {
    "title": "KARMINE LIFE SEOUL",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2025",
    "description": "YouTube thumbnail for esports organization Karmine Corp, for a documentary-style vlog looking back on their journey in South Korea during the League of Legends First Stand tournament in Seoul.",
    "image": "karmine-corp-karmine-life-seoul",
    "size": [
      1920,
      1080
    ],
    "alt": "Dark thumbnail titled Our first international final: players around a stage, in English and Korean.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/dbeab48dcd59f896dbb6968ea218b64eae76e65a-1920x1080.jpg",
    "tint": [
      "#2a3f57",
      "#252733",
      "#351a1d",
      "#2a1c2e"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAUCBAYH/8QAIxAAAgEDAwQDAAAAAAAAAAAAAQIDAAQRBSFBBhITMRRRcf/EABYBAQEBAAAAAAAAAAAAAAAAAAQCA//EABsRAAEFAQEAAAAAAAAAAAAAAAEAAgQRIWED/9oADAMBAAIRAxEAPwDldz4D05Zvb3ETXoyZUjOcjgftIyjTSxh4WCggsc8c1mNLkcMVDsB7wDTqSWQR7O3r7rVo9n5edtWDFaLcCHcqlDVktvnyi0PbCDgB23oqmYkJyVyTRShEzShGTZxf/9k="
  },
  {
    "title": "LA KARMINE CHEZ T1",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnail for Karmine Corp’s Karmine Life episode, filmed in Seoul during their journey at the League of Legends First Stand tournament.",
    "image": "karmine-corp-la-karmine-chez-t1",
    "size": [
      1920,
      1080
    ],
    "alt": "Blue Karmine Life thumbnail: three players with a South Korean flag and a tower behind them.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/7c338255b3d9633c7a8c8486f12826b479bd35ae-1920x1080.jpg",
    "tint": [
      "#507ea5",
      "#3a6295",
      "#3a70b9",
      "#486fb5"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAUGAQL/xAAiEAACAQQCAgMBAAAAAAAAAAABAgMABAURBhIhQTFRYaH/xAAWAQEBAQAAAAAAAAAAAAAAAAAGAQT/xAAhEQACAQMDBQAAAAAAAAAAAAABAgADBBIFEVEhMYGh8f/aAAwDAQACEQMRAD8AQ3GVts45aSzIyE7gBid7H0K65BxKPANiMiDG1v8AE0THbEms4metzMwVdh/BKg6qozE7yQKJOrAAkAoPH8pZV0o745c+4bTU1Qg48eNvsiFvoGLm3x7LH2Ot+/2ikNxkbtLiVUncKGOgPVFb1p3agKKvaR7e0qMXKdTP/9k="
  },
  {
    "title": "PODCAST EWC",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "Youtube thumbnails for Karmine Corp's Esports World Cup podcast. A/B testing with different thumbnail concepts.",
    "image": "karmine-corp-podcast-ewc-cover",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/0b14a9a7fb3926aacae781256417e7070b29b1a6-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAQFBv/EACEQAAICAgEFAQEAAAAAAAAAAAECAwQABREGEiExcRNR/8QAFgEBAQEAAAAAAAAAAAAAAAAABQQG/8QAIBEAAQQBBAMAAAAAAAAAAAAAAQIDBBEABRIxQRMhcf/aAAwDAQACEQMRAD8AV6fvaHWz17NONrM9cMqELz+nP9GbGXqqnfrJXta94IeO4ymPtIYeh8yDr6deLQiSOCNXX0wXyPONVmM/CS8OjKOQRi0tpuOS2QTd91kWkhzUG/OlW3bQ4Buh3ke1t+njZlYytExYllZT7wx25rqbWGJrxk/MMZjxlJaSEn1WYSfOQqU4XAbs3Roc/M//2Q=="
  },
  {
    "title": "PODCAST EWC",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "Youtube thumbnails for Karmine Corp's Esports World Cup podcast. A/B testing with different thumbnail concepts.",
    "card": false,
    "image": "karmine-corp-podcast-ewc-1",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/974c4982b35fd353f6ab826191df09f008f49358-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAMFAv/EACIQAAIBAwQCAwAAAAAAAAAAAAECAwAEBQYSEyERMTJBkf/EABYBAQEBAAAAAAAAAAAAAAAAAAUEBv/EACERAAIABQQDAAAAAAAAAAAAAAECAAMEEWEFBhIxEyGB/9oADAMBAAIRAxEAPwBGM1Fcyyw+bO6Kifm2iY/tWcvmOVGY2F6imYSli/gUwxpHheREVXX0wHYpEU8ky7ZW3qVBIIHdX1VLJp3C2J+xo5Gm+VCeXWIymsREWEcF3tLFu5KKkzqvM/Q+R+qKWTb1O6hrn3mCJkx0YrfrEf/Z"
  },
  {
    "title": "PODCAST EWC",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "Youtube thumbnails for Karmine Corp's Esports World Cup podcast. A/B testing with different thumbnail concepts.",
    "card": false,
    "image": "karmine-corp-podcast-ewc-2",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/e9c019cde530d8634547584cc74e61d350b2f127-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAUGBP/EACQQAAIBBAEDBQEAAAAAAAAAAAECAwAEBRIGETFBExQhIlFx/8QAFQEBAQAAAAAAAAAAAAAAAAAABQb/xAAeEQACAQQDAQAAAAAAAAAAAAABAgQAAxExBRJBIf/aAAwDAQACEQMRAD8AyYPI8exLW95bq08lsGRWC9RIW/aq35pjMlClpNaGOM/bcJq2w8fHiknFooksIQsUYATtqDTxI09wW9NNj06nUU4IlsBlcZ36fanG5RwUZPmMeA6FTN1lsC1zKxZ4mZiWVlPeimuSs7Z7ti0KE/yil40braULrFSs7kFuSHZwcknRr//Z"
  },
  {
    "title": "PODCAST EWC",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "Youtube thumbnails for Karmine Corp's Esports World Cup podcast. A/B testing with different thumbnail concepts.",
    "card": false,
    "image": "karmine-corp-podcast-ewc-3",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/7b2ea12eb3f386decd6a1670d865bf5aeeeaa93e-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAABAUA/8QAIxAAAgEDAwQDAAAAAAAAAAAAAQIDAAQRBRMhBhIiMRRB8P/EABUBAQEAAAAAAAAAAAAAAAAAAAQF/8QAHxEAAQQBBQEAAAAAAAAAAAAAAQACAxFhBAUGIVHB/9oADAMBAAIRAxEAPwA+mdSXMksGbK7ZfkbvaJj7q1rOs7qkmwvUDTCXJf8Ac0jTTtwRdgUYXjxFIaV95mJyTj2AarHbYg6vMqqYiLCkr1iIS6pBd4LFuX5rVP1nz1CQsBnj6xWpzOPad7Q6z3lEMzwa+L//2Q=="
  },
  {
    "title": "RÉSUMÉ KEYNOTE APPLE",
    "client": "01NET",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "Youtube Thumbnail for 01net's summary of WWDC 2026.",
    "image": "01net-resume-keynote-apple",
    "size": [
      1920,
      1080
    ],
    "alt": "Red YouTube thumbnail titled Résumé de la WWDC 2026: a phone showing Siri AI and a man in glasses.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/c89253f06b50afbcf783e5edfd40dc8710b8acd3-1920x1080.jpg",
    "tint": [
      "#a2464a",
      "#c34640",
      "#a76755",
      "#8e3a35"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAUGAv/EACEQAAIBBAIDAQEAAAAAAAAAAAECAwAEBRIGESExQSNR/8QAFgEBAQEAAAAAAAAAAAAAAAAABQEG/8QAIBEAAQMDBQEAAAAAAAAAAAAAAQACEQMEYQUSEyMxUf/aAAwDAQACEQMRAD8AQcayeRx+JWPGYqB1cFXmYdszfBTnFXKRcpge8toYJzD+iKPG5Ho1rEO0E1vFEdI9u9R/aQc8leC8hmhYpKsp6Ye6Lb2saFqTeGjc1nGSDIifqnuUyW0ucuWi1C7dED4aKn7gmSd3fyzEkk/TRV4cpGlqhYwN2eZX/9k="
  },
  {
    "title": "RÉSUMÉ LES ANNEAUX DE POUVOIR S2",
    "client": "JOURNAL DU GEEK",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "Thumbnail for Journal du Geek's recap of The Rings of Power season 2.",
    "image": "journal-du-geek-resume-les-anneaux-de-pouvoir-s2",
    "size": [
      1920,
      1080
    ],
    "alt": "Purple thumbnail of three characters from The Rings of Power, titled Résumé saison 2.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/0bd6f3452ca0bfe9c356a0940b1fb76f09bd86db-1920x1080.png",
    "tint": [
      "#a84d77",
      "#ac4588",
      "#913d6f",
      "#ca3fa5"
    ],
    "lqip": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAALCAYAAAB/Ca1DAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADJklEQVQokQXB6U+bBQDA4TczDp1H9kUzcMZEEkeMy7IsCyMMoqIVFxxKC2tpaaGU0owerF1ZKW05yn20jLYcKyu4Whlso2vZkJB2A9aOiITBjkjU6EyWEN0X/4OfzyM4XzUy8p6d2BedJDXtJO1tLDkusWBsYFHuYk0c4akxzq49zuPae6RESyycCTGj6GH2XDcLhX7mDvsY3d+NZ58Toe2NRkaPNDFdpOfaOTV3LSZW3M0k7ZdIartY1wbZsfvYbveyaZ0jJb5DomyCuNpKuFRDONdM+AM3YwfcDOxzIHS+Y2bsuBH/lzLGJWXEDRoetDSTtnST0vezZu5k1Wrivq2BdPswm/o4j7QRNpqczCrkjBfICR5pxH/QQfcrNoS2LBOB03omv6skUlVBVKdiud7GQ8UoD+uGuWM0cL2ujBs6Mffsreza7vLnxRiPXF3M1MrxfvUt3hPVDGaZcWWYESyZdXiLjExXqbmmFDNfq2Ktuo+d8lus1wQI11XhlX5KqOYsKxd7eGFN8489wRN3H7NaJf0lJXQWltP1kQ7HmwYE3fuVtBbW0yuR4y4VMSWtJl09wYZ8hriqBb/qLJ2SfKa0Utbt4+xZt3jpSPCsrZdorQZPsZiuAin9RxvwZLUg6D+WYcmr4nxBCapT+TiLZYQVPXyvcOGTV+JXfUNv+ecE1TJWHT6ed6yw1xZn98IgCVkT4SIDwdNmZgr6WCoMI7Tn1dOcq8RwSkx9fimNIjkd0kYGai1M6AzcMjUyrdYQqtKRbBrh98FF/u64za8NITaU4yTKAiTKJvlFGeM3VRrBl2tmKFePR2TGX+nEp3ARqHEzZRgiavWRtI/yk3mY2Pkh7l8IsdU8zxPjbR6ro2wrYmxJ4jyVLPFXxQNeiNYRRrJNBHIshPJc/Himn8jX/fxQ3EdE4mFWNswNmZebFV5uSrxESy+z+FmA1IlpNo9eZytnnp3sBf7IXmbvwzX+PZRGGHhLx+WDBsbetRDMshHMtHHlsI0rnzi4erKVyeMuQsdaCR9zE8npIpo5wOrbE2y+HmY7Y45n+2M8f22ZlwdS/JfxM/8D27ohgsF0DAcAAAAASUVORK5CYII="
  },
  {
    "title": "RLCS EU",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnail templates for replays of Karmine Corp’s matches during the EU Rocket League Championship Series.",
    "image": "karmine-corp-rlcs-eu-cover",
    "size": [
      1920,
      1080
    ],
    "alt": "Blue thumbnail for the RLCS, Day 01: a player with Karmine Corp and M8 logos.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/6bc7f6e6d19543e9c101328aeb35530cf0883618-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAUGBP/EACUQAAEDAwIGAwAAAAAAAAAAAAIBAwQABREGExIUITFBcSJCgf/EABYBAQEBAAAAAAAAAAAAAAAAAAYDB//EAB8RAAEEAgIDAAAAAAAAAAAAAAECBBESAAMFMXGR4f/aAAwDAQACEQMRAD8AgZjkaJJgPFvBMaVdwTT4qqdsLTl+VHumlJDj0QjmvHgXMZ9eqVaqcN3lNxeLA5/aotGtgb7SEOUyPTxWgOm4WlKT1a3zCWp2nWguqyqsZktGg35kBt6UyKuEn270U/v9ymMXN1tmQYAPRBTxRVxrURIA9YVLrkFmw2RPnP/Z"
  },
  {
    "title": "RLCS EU",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnail templates for replays of Karmine Corp’s matches during the EU Rocket League Championship Series.",
    "card": false,
    "image": "karmine-corp-rlcs-eu-1",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/e7a05bfb9581fca56a9a73cda546d69a81d8631a-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAABgAF/8QAIxAAAQMEAgEFAAAAAAAAAAAAAgEDBAAFERIGMSITIVJxgf/EABUBAQEAAAAAAAAAAAAAAAAAAAYE/8QAIREAAQIEBwAAAAAAAAAAAAAAAQADAgQREgUUIjFBcZH/2gAMAwEAAhEDEQA/ABgtw2J9ukTDfYca2J3cfEsdarWxPv0W6WKa3GgkLshcCheSljpc0c5w+4cWFuar7Z/aYcLisFMgbNiuWtl+8U6m5cOEQxbVqi7M0Gms0IdVtFmWjgkiXAbelMp6hfLuqkt3nygmkIPmIonSLVVVpPA8RQv4g4bw4AD2v//Z"
  },
  {
    "title": "RLCS EU",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnail templates for replays of Karmine Corp’s matches during the EU Rocket League Championship Series.",
    "card": false,
    "image": "karmine-corp-rlcs-eu-2",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/fda44fd7c0d559b78502ce53db7178175ad0c9ab-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAQFBv/EACEQAAICAgIBBQAAAAAAAAAAAAECAwQABQYRUSEiMUFS/8QAFgEBAQEAAAAAAAAAAAAAAAAABgMH/8QAIxEAAAYBAgcAAAAAAAAAAAAAAAECAwQREgUTFCEiUXGR4f/aAAwDAQACEQMRAD8AwV1oKdmhOwnS3F2ZA6+0n66OOyS09norNm5DJJsJXKxMPXrxiXKZXmasJWLAJ2AfOW+IIr2CGAIUAgHNBlRsySgz5XfwEW5aWmzl42ok0DT8EsW6Ec1mIGRv184Za22zux3Ckdh1UAdAYZbbV2L0CvF6g51k5V+R/9k="
  },
  {
    "title": "TEST OPPO FIND X9 ULTRA",
    "client": "01NET",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "Youtube Thumbnail for 01net's review of the Oppo Find X9 Ultra.",
    "image": "01net-test-oppo-find-x9-ultra",
    "size": [
      1280,
      720
    ],
    "alt": "Red thumbnail for a test of the Oppo Find X9 Ultra: a man in glasses holding up the phone.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/b11c9160e744f7988d6881b9d759286034d60ef8-1280x720.jpg",
    "tint": [
      "#b24b4e",
      "#a9352e",
      "#a12628",
      "#9c2f2c"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAgMAAAAAAAAAAAAAAAAAAAUDBAb/xAAiEAABAwMEAwEAAAAAAAAAAAACAQMEAAURBhMhURQiMUH/xAAWAQEBAQAAAAAAAAAAAAAAAAAFAgf/xAAiEQABAgUEAwAAAAAAAAAAAAABAAIDERIhMQQUFVEyQaH/2gAMAwEAAhEDEQA/AFUHUcd6zeKEGM0IjhE6XtKz1vXy7hHburwOb7uMfMpnhKSR3DGE5glT1qW8kox7Q4PBiOUJPuc0T5ske1ocYbfV1QhajBn7Nyr+t7XaomoXmYS7DYIiKHRftFIZbhyJTrrxKbhLlSLlVoq2utlH8e3r6V//2Q=="
  },
  {
    "title": "UNDER CHUPA",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2023",
    "description": "YouTube thumbnail for a Karmine Corp concept video featuring the organization’s best-known personalities, including founder Kameto, produced in partnership with Chupa Chups.",
    "image": "karmine-corp-under-chupa",
    "size": [
      1920,
      1080
    ],
    "alt": "Pink thumbnail titled Under Chupa: six people around a Chupa Chups lollipop.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/77c07a5e4d99948667a925e4ee2bd6f2f7697f30-1920x1080.jpg",
    "tint": [
      "#ad4950",
      "#b55856",
      "#e4596c",
      "#cb3a52"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAIBAwUG/8QAJBAAAQQBAwMFAAAAAAAAAAAAAQIDBAUAERIiBjFRISMyYYH/xAAXAQADAQAAAAAAAAAAAAAAAAACBAUH/8QAHhEAAgEEAwEAAAAAAAAAAAAAAhEAAQMSMQUVIpH/2gAMAwEAAhEDEQA/AM5fSdcLqujvyJpccO4oSe37kWdPGoIbhTWyShTu5eitOI7E/ePMnyo904pl5SVJHofGPOs5kyvdbkvqcQUHUHTJ6VGVZpBcEVyo3M9rbcpLtN8oth7axu0cVyB8YZxq2kb1cB38YYLUe6gw85P7P//Z"
  },
  {
    "title": "VLOG À ATHÈNES",
    "client": "ZACK NANI",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "Youtube thumbnail for Zack Nani's vlog in Athens, Greece.",
    "image": "zack-nani-vlog-a-athenes",
    "size": [
      1920,
      1080
    ],
    "alt": "A bearded man in a cap pointing at the Parthenon and a road sign reading Athènes.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/c2d18efc8b6cb66a0213f3b0aec132229831481b-1920x1080.jpg",
    "tint": [
      "#5276a1",
      "#689db8",
      "#b8a5a6",
      "#b49675"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAYHBAX/xAAjEAACAgIBAwUBAAAAAAAAAAABAgMEABEFBhIhEzEyQVFh/8QAFgEBAQEAAAAAAAAAAAAAAAAABAID/8QAHxEAAQQCAgMAAAAAAAAAAAAAAQIDBBEABTFBEiIy/9oADAMBAAIRAxEAPwDFboRVuZ5KBKFiC7CpJlIJB/NZ0Ol+NnQPMVb138nuGtZaOp4o042aZY0Euvl2jeR9L1l1lLTOSD4zGZOeaWEJWQLvns4hmCy435qSCaA46GNlWtGIVE0ESv8AfcQSf7hi9TZpYQ0hLNv3OGUndy6HvhFaGFfxn//Z"
  },
  {
    "title": "VLOG KINGS LEAGUE #6",
    "client": "KARASU",
    "category": "Thumbnails",
    "featured": false,
    "year": "2023",
    "description": "Thumbnail for week 6 of Karasu's Kings League vlog. One of the French teams that competed in the latest Kings League, led by streamer Kameto.",
    "image": "karasu-vlog-kings-league-6",
    "size": [
      1920,
      1080
    ],
    "alt": "Kings League thumbnail: players celebrating in front of a goal, titled Semaine 6.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/20715c81fc50559972e7ca81db0cab9b94ce8ae0-1920x1080.jpg",
    "tint": [
      "#593937",
      "#85333b",
      "#744852",
      "#c5575a"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAUHBv/EACQQAAEEAgECBwAAAAAAAAAAAAECAwQRAAUSBjEHExRBUnHB/8QAFQEBAQAAAAAAAAAAAAAAAAAABAb/xAAeEQACAgEFAQAAAAAAAAAAAAABAgADEQQFMVFx4f/aAAwDAQACEQMRAD8Al2i9d1HKiIZecU8ywWlp4WEj2x0IGyjbBC3mVyIzSEhQUiuVHt9YeHSzC2jzkU+WsiiRlE3+ylvQ0Bx4kX8QPzC2MFGRKGnTtXaA4DZx3MFK6acmynpEZLUVtxVhqwKwx7NPJ6z3oYYVb1IBIlgm3IFAHHn2f//Z"
  },
  {
    "title": "ÇA TRAÎNE LA NIGHT",
    "client": "SASSO",
    "category": "Music",
    "featured": false,
    "year": "2024",
    "description": "Cover artwork for “ça traine la night” a single by rapper Sasso.",
    "image": "sasso-ca-traine-la-night",
    "size": [
      3000,
      3000
    ],
    "alt": "A smiling man leaning back on a boat in front of a city skyline, under the title Ça traîne la night in script.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/48c86a068c965209de48896b1ba60eb7bb0e92a3-3000x3000.jpg",
    "tint": [
      "#dedfe0",
      "#d4d9dc",
      "#828b88",
      "#78817e"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGAABAAMBAAAAAAAAAAAAAAAAAAUGBwP/xAAlEAABBAICAQMFAAAAAAAAAAABAAIDBQQRBhIxEyEiMkFRYYH/xAAXAQADAQAAAAAAAAAAAAAAAAAAAQID/8QAGhEAAwADAQAAAAAAAAAAAAAAAAEREiEx0f/aAAwDAQACEQMRAD8A3yTJBl6t9ymRkhjR2adEfZVLifNavPr4Z5y+PIf9TCw/H+rtbc5q8a5x6xglkmnG2kN9gP2iwm1VEu6YOO963+UVCuOd4OLnPicXEt89RsIq0ZZMw+turNtVCW50423eu3hTFvZ5Yz6eX1XGWVoa5586KIpH6VW5sMltnkD1CfkfKIiFwT6f/9k="
  },
  {
    "title": "CHERKI",
    "client": "SASSO",
    "category": "Music",
    "featured": false,
    "year": "2026",
    "description": "Cover artwork for “cherki” a single by rapper Sasso.",
    "image": "sasso-cherki",
    "size": [
      3000,
      3000
    ],
    "alt": "Dark portrait in profile, a band of blue light across the eyes.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/a4d2cdd77227be1b2ee360ffff06c6dd1f7b4c73-3000x3000.jpg",
    "tint": [
      "#06090c",
      "#050607",
      "#040506",
      "#040405"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAFwABAQEBAAAAAAAAAAAAAAAAAAMCCP/EACAQAAICAQQDAQAAAAAAAAAAAAABAgMRBBMhURIiMUH/xAAWAQEBAQAAAAAAAAAAAAAAAAAAAQL/xAAWEQEBAQAAAAAAAAAAAAAAAAAAESH/2gAMAwEAAhEDEQA/AOX641rUwha2qk/Zo1ro0KzOmk5Vv5lYITxuvnKyPL8+x6NXIk1ahS2+GkgKdtw5k0+sgyqV6xbJLsmAAAAH/9k="
  },
  {
    "title": "COMME UN SHLASS",
    "client": "LA F FT. SETH GUEKO",
    "category": "Music",
    "featured": true,
    "year": "2023",
    "description": "Cover artwork for “Comme un Shlass” a single by rapper La F featuring Seth Gueko.",
    "image": "la-f-ft-seth-gueko-comme-un-shlass",
    "size": [
      3000,
      3000
    ],
    "alt": "Black and white split portrait of two men wearing chains, with the title Comme un Shlass in gold script.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/8dc300a34062d7078dcd943a1a6ebcc2f0750f21-3000x3000.jpg",
    "tint": [
      "#171717",
      "#383838",
      "#5c5c58",
      "#272722"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGQABAAMBAQAAAAAAAAAAAAAAAAUGCAIE/8QAIhAAAgIDAAEFAQEAAAAAAAAAAQIDBAAFERITITFhcUFC/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAEC/8QAFxEBAQEBAAAAAAAAAAAAAAAAAAESQf/aAAwDAQACEQMRAD8AzS2vlr3BBeBrseeXkPcd+stOmSjXnhp2J0aFiQZlPCO/uerXPS2WvuWLFGWXYI/Vsklwfo5Ly2KlXX161jRJY2kigq3jxQD8e2Z1J0cPR0UDeD7C47D/AEnCD+Yyr7LfzNaKzVK8bxjw8UXgHMZoaZ1mj1Xrz0ItfWhrTVHdljXh6Pg9zLm/v26e6k9G1N1GKqxbpAB9sYyWSiCmmeWRnkYs7HpJ/pxjGUf/2Q=="
  },
  {
    "title": "CONCERT POSTER",
    "client": "SASSO",
    "category": "Music",
    "featured": true,
    "year": "2024",
    "description": "Print and digital poster for rapper Sasso’s concert in Lyon in late 2024.",
    "image": "sasso-concert-poster",
    "size": [
      1452,
      1876
    ],
    "alt": "Black and white concert poster: Sasso's face with a torn strip showing one eye, 4 October 2024 at Le Transbordeur, Lyon.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/641c61f70547f4693783ee206d6191efd148503e-1452x1876.jpg",
    "tint": [
      "#c9c8c9",
      "#bbbabb",
      "#353535",
      "#2a2a2a"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAaABQDASIAAhEBAxEB/8QAGgAAAQUBAAAAAAAAAAAAAAAAAAQFBgcIAv/EACcQAAEDBAIBAgcAAAAAAAAAAAECAwQABQYRITESBxMiMkJRYXGB/8QAFAEBAAAAAAAAAAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/ALqzzNoVpgsvtXAMgqKSdcE643UGs/qm3OmNMt3Ih9biUhs6Pls86/lJc4yTHLpmMTFUMofkMO+bvkPh2Pp/JqncsejYv6hs3iPbwxGjPglgHsjsUG0E3uCUg++KKhuH5DY8nsMe6QHG0tO8FKyAUqHYNFBhV29znb4u7qeWJynPdLg4PlS263R+/wAhcqdICXVcqCieT96Yz3Xb3zj9UDvAv1xs7BiwJpDO/PSetmimYdUUH//Z"
  },
  {
    "title": "DEMAIN C'EST LOIN",
    "client": "MECRA",
    "category": "Music",
    "featured": false,
    "year": "2024",
    "description": "Cover artwork for “Demain c’est loin” a single by rapper Mecra.",
    "image": "mecra-demain-c-est-loin",
    "size": [
      3000,
      3000
    ],
    "alt": "Black and white photo of a man in a cap seen through a car window, his face pixelated, titled Demain c'est loin.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/c99a9de4b6607eef47e96ff7023767cf264f3c18-3000x3000.jpg",
    "tint": [
      "#212121",
      "#1e1e1e",
      "#171717",
      "#1b1b1b"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGAABAAMBAAAAAAAAAAAAAAAAAAIDBAj/xAAhEAACAgICAwADAAAAAAAAAAABAgADBBESIQUTURQxcf/EABQBAQAAAAAAAAAAAAAAAAAAAAD/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwDn7FrctVXilQzjff35LMhs7EyLMfLY0Ov7B6mbx4ucqK0b2VHkDvUn5MZ113uyEsYt1yPcCgZTnsqrH6REqRSB30YgZ/dYWJ5tv+zf+TfQqCu1wCN63EQHD2ks5O4iIH//2Q=="
  },
  {
    "title": "J'TOURNE EN ROND",
    "client": "SASSO",
    "category": "Music",
    "featured": true,
    "year": "2025",
    "description": "Cover artwork for “J'tourne en rond” a single by rapper Sasso.",
    "image": "sasso-j-tourne-en-rond",
    "size": [
      3000,
      3000
    ],
    "alt": "A black vinyl-like disc shaped as a dark planet, with the title J'tourne en rond.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/edd4175655b7c7174a48dc3bff9b000012d1fc43-3000x3000.jpg",
    "tint": [
      "#111518",
      "#0c0e10",
      "#0e0e10",
      "#0e0e0f"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGgABAAIDAQAAAAAAAAAAAAAAAAIDBAUGCP/EACQQAAEEAgAFBQAAAAAAAAAAAAEAAgMEBREGIVFhcRITMkGR/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAL/xAAVEQEBAAAAAAAAAAAAAAAAAAAAEf/aAAwDAQACEQMRAD8A85YEYyE+/lGPnA+MLTrfkrKyuUxFsGOLEx1QOTXxOOx52tPjac9+3HWqgOlfyAcdD9XQ8U4DKxUorVmpVghhYIyYXg+ruR1VVMcq8AOIB2PooogaCKVJMe5jgWEg9ldLamlaGvkcR02iIKEREH//2Q=="
  },
  {
    "title": "LA FUSÉE",
    "client": "LA F",
    "category": "Music",
    "featured": false,
    "year": "2023",
    "description": "Cover and tracklist design for “La Fusée” an album by rapper La F.",
    "image": "la-f-la-fusee-cover",
    "size": [
      3000,
      3000
    ],
    "alt": "Blurred black and white record disc with a small child standing at its centre.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/0f8100dc3071f52afc01f8abd88c92e7f090b472-3000x3000.jpg",
    "tint": [
      "#d9d9d9",
      "#ebebeb",
      "#f0f0f0",
      "#ebebeb"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGgABAAIDAQAAAAAAAAAAAAAAAAUGAQIDB//EAB8QAAICAgMBAQEAAAAAAAAAAAECAAMEBQYREjFRof/EABQBAQAAAAAAAAAAAAAAAAAAAAD/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwD3rmvJhocYJiol2fYO66mP9kdwbbcl2tz27enDpxh8RO/Yk7stPh5GzXNyalawL5DEfJX+KZFp5Hs6rU6RW81kAjsQL1Ewo6AEQBAI6I7E0SmpG9JWob9AiIHSIiB//9k="
  },
  {
    "title": "LA FUSÉE",
    "client": "LA F",
    "category": "Music",
    "featured": false,
    "year": "2023",
    "description": "Cover and tracklist design for “La Fusée” an album by rapper La F.",
    "card": false,
    "image": "la-f-la-fusee-1",
    "size": [
      3000,
      3000
    ],
    "alt": "Black and white collage of a blurred face and a rocket on its launch pad, above a track list.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/86f994d37b409fc57bec50c778707967095f3375-3000x3000.jpg",
    "tint": [
      "#b5b5b5",
      "#939393",
      "#cccac9",
      "#f3f1f1"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGAABAAMBAAAAAAAAAAAAAAAAAAQHCAb/xAAkEAABBAEEAQUBAAAAAAAAAAABAAIDBAUGERIhUQcVIkFhQv/EABUBAQEAAAAAAAAAAAAAAAAAAAAB/8QAFxEBAAMAAAAAAAAAAAAAAAAAAAExQf/aAAwDAQACEQMRAD8Atb011HSzelWW6Ty90I2eH/ypOrclXzeiM1HQAeXQkB7PtV57DrHEaonGIwwqYCw7lJWieO/PaujB0qMGHZWFcRNe35xkd7oMV5jA2ocjNEI3jhsNiPwIth5DSGNs25JhQa7n2T5RB1e3Lly7H6olBwfLMCxo4nrYIimrFJnfkoiKo//Z"
  },
  {
    "title": "PARANOÏAQUE",
    "client": "RD",
    "category": "Music",
    "featured": true,
    "year": "2023",
    "description": "Cover artwork for “Paranoïaque” a single by rapper RD.",
    "image": "rd-paranoiaque",
    "size": [
      3000,
      3000
    ],
    "alt": "Dark red cover: a face in shadow crossed by a green and red light streak, titled Paranoïaque.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/d1a20d184614bc04415334ecbdf9286530c1da8e-3000x3000.jpg",
    "tint": [
      "#0c0a05",
      "#290803",
      "#121610",
      "#060305"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGgABAAIDAQAAAAAAAAAAAAAAAAMEAQIFCP/EACIQAAIDAAAFBQAAAAAAAAAAAAECAAMEBRESITEGMkFRYf/EABcBAQEBAQAAAAAAAAAAAAAAAAMCAAT/xAAdEQADAAEFAQAAAAAAAAAAAAAAAQIxAxESExRB/9oADAMBAAIRAxEAPwDyzUhsdVXyx5CdPdkarQUKnpqUAmTejso18dzI/sB5ma8etufiW0AEVmw+PqFXJ1shtCoTpWS03Yq6wrWNz/BE4LEkxJ6E/rG9SWJRYw67sdwszuUcfImNFthfrLsWfue8RHOFZK8RExR//9k="
  },
  {
    "title": "PLAYLIST ÉTÉ",
    "client": "KULTUR",
    "category": "Music",
    "featured": false,
    "year": "2024",
    "description": "Artwork for Kultur’s summer playlist on streaming platforms.",
    "image": "kultur-playlist-ete",
    "size": [
      3000,
      3000
    ],
    "alt": "Square cover in orange and yellow heat-map colours: a face in profile wearing sunglasses, titled Playlist Été.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/40cd7f6a3d565822cfd00c3d7ac310e9ee9309e4-3000x3000.jpg",
    "tint": [
      "#fb8712",
      "#fb6c0b",
      "#fc8c04",
      "#fd650b"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGQABAQADAQAAAAAAAAAAAAAAAAYBAgQF/8QAIRAAAgICAgIDAQAAAAAAAAAAAQIAAwQRBSESIhQxMmH/xAAWAQEBAQAAAAAAAAAAAAAAAAAFBwT/xAAfEQACAgICAwEAAAAAAAAAAAABAgADERIhcQUxUYH/2gAMAwEAAhEDEQA/AKbjnxmFTEI1p0PZZ2c81PylTJNaUV1eTAdb/k8pMG3CppuPsynepvn8rVyTCu/HA60W12JIbHa2wMPQ+SmtVvaHQ5UZ/JKX2ZNtrPg4gTHP5HjE686yxbFWu4vpQCQdDcRpGOowOI+jZUYAlty58aUAAGxJPlrGow7nr6YD7iINQBuB1BPHc47meOxamw6mZdsRskxER0kzZYx3PM//2Q=="
  },
  {
    "title": "TOUR DU MONDE",
    "client": "SASSO",
    "category": "Music",
    "featured": false,
    "year": "2023",
    "description": "Cover artwork for “Tour du Monde” a single by rapper Sasso.",
    "image": "sasso-tour-du-monde",
    "size": [
      3000,
      3000
    ],
    "alt": "A man sitting on a rooftop among weathered wooden pillars under a pale sky, with Arabic lettering overhead.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/30f866b6eb33be9d484432399e62a5048fe182b1-3000x3000.jpg",
    "tint": [
      "#a0b0ab",
      "#6f8990",
      "#9a8571",
      "#a69983"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGAABAQEBAQAAAAAAAAAAAAAAAAYHAwX/xAAjEAABAwQCAwADAAAAAAAAAAABAAIDBAUREiExBhNBIpGh/8QAFwEBAQEBAAAAAAAAAAAAAAAAAwUCBP/EAB4RAAIBBAMBAAAAAAAAAAAAAAABAwIRFFEEEiFD/9oADAMBAAIRAxEAPwC5mt8cktRE3T2QgbNx1lSFxoHCZ2W/oK9td5t1f5VfjFNH6zrqTgArlFVWy6GV9DPFJq4sdr8I7WYZ1VTdhT8Zx19UZlLTfmeEVbLNRNkcJaeUOz8blEmTHsPGk0Y345UTVHlDg+RwAjdw04zx9VtZak2ijJoI44jOSH9nP9RFL+aLD9lZ7rLhNqAdDjjpERcqbsO0rn//2Q=="
  },
  {
    "title": "INTRODUCING THE FIRST DEX PLATFORM",
    "client": "HYPERSWAP",
    "category": "Corporate",
    "featured": false,
    "year": "2025",
    "description": "Promotional visual for Hyperswap, introducing its platform on the Hyperliquid blockchain as part of its launch campaign.",
    "image": "hyperswap-introducing-the-first-dex-platform",
    "size": [
      4063,
      2281
    ],
    "alt": "The HyperSwap wordmark glowing green on black.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/cbcf9854ab7c8e84df605d1671ff898884fe336e-4063x2281.jpg",
    "tint": [
      "#000b01",
      "#010b01",
      "#010d02",
      "#010d02"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAQFAQj/xAAcEAACAwEBAQEAAAAAAAAAAAABAgADBBEFUTL/xAAUAQEAAAAAAAAAAAAAAAAAAAAD/8QAGBEAAwEBAAAAAAAAAAAAAAAAAAECEQP/2gAMAwEAAhEDEQA/AOYPOzVarit16Uj60oafJyV0syb6WIHefZEX9CM6wAqcHIdRTeqsBvndVqrELQmQiDH/2Q=="
  },
  {
    "title": "INTRODUCTION DECK",
    "client": "AMINI AI",
    "category": "Corporate",
    "featured": false,
    "year": "2024",
    "description": "Presentation deck for Amini AI, an AI company based in Nairobi, Kenya.",
    "image": "amini-ai-introduction-deck",
    "size": [
      1920,
      1080
    ],
    "alt": "Dark presentation slide with a faint map of Africa and the headline AI powering verticals, AI everywhere, impact of AI in Africa.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/d713c238c764b46450611ef2e0a788aaabe54992-1920x1080.jpg",
    "tint": [
      "#343434",
      "#101010",
      "#1e1e1e",
      "#050505"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAYBAwUH/8QAHxAAAQQBBQEAAAAAAAAAAAAAAQACAxEEBRITIUFx/8QAFAEBAAAAAAAAAAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AOLajrTRj8Yxo7qt3qU5s0OeRVElbGa4llGiPiX8+hK2gB14gmed8z9zj3VdBCraBSEH/9k="
  },
  {
    "title": "ONE TALENT, ENDLESS MAKEUP",
    "client": "AGENCE TALI",
    "category": "Corporate",
    "featured": false,
    "year": "2025",
    "description": "Promotional visual for Agence Tali, showcasing one of their talents and the makeup looks she creates.",
    "image": "agence-tali-one-talent-endless-makeup",
    "size": [
      1080,
      1350
    ],
    "alt": "Poster on a deep blue gradient: a woman in black stands surrounded by floating portraits of made-up faces, under the words One Talent, Endless Makeup.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/8bdfc5e01f8fb6eaed59add7b6775ac62d29b807-1080x1350.jpg",
    "tint": [
      "#1a1821",
      "#1b1720",
      "#121361",
      "#1f1c69"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGgAAAgIDAAAAAAAAAAAAAAAAAAUDBAIGCP/EACYQAAIBAwMCBwEAAAAAAAAAAAECAwAEBREhMRJBBhQiQlFhcaH/xAAXAQEBAQEAAAAAAAAAAAAAAAACAwQG/8QAHREBAAICAgMAAAAAAAAAAAAAAQACAxEFEhQhMf/aAAwDAQACEQMRAD8A5vsmgWcNdq7x/CnemOVTHoimOGaN3XqX1AirfkbJMJPcxgSOqIp1O4c9xTfG+FkbJYJbi7SW3vkPVttHoODVLaqx1xqTRQSKKfZrF2tpemKG4R1A3I7HUjT+UVcwKbk106igM6oyBmCNyNdjV1stftYwWhnYQwktGBsQT91Ubk1k/t/K7J4/FZFPkxmWx6JCQzEkkknuaKmXiil4eOHuz//Z"
  },
  {
    "title": "ROAD MAP AVAILABLE",
    "client": "HYPERSWAP",
    "category": "Corporate",
    "featured": false,
    "year": "2025",
    "description": "Promotional visual for Hyperswap, introducing its roadmap on the Hyperliquid blockchain as part of its launch campaign.",
    "image": "hyperswap-road-map-available",
    "size": [
      1920,
      1080
    ],
    "alt": "Green and black announcement: a grey cartoon cat mascot in a green T-shirt next to the words Roadmap available.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/e2f7bccb2364011bcdbaef394d34c86ee2846278-1920x1080.jpg",
    "tint": [
      "#122414",
      "#2d3f35",
      "#1f3622",
      "#1b6b1e"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAYHAv/EACEQAAICAgICAwEAAAAAAAAAAAECAwQAEQUhBhIxQVFh/8QAFQEBAQAAAAAAAAAAAAAAAAAABQT/xAAeEQABBAIDAQAAAAAAAAAAAAABAAIDBBEhBSIxof/aAAwDAQACEQMRAD8AhcPDwy1lcWY0YjtW+sZvFa0ScXYVGYkEjYj2GP8AMWQB6jrKP4NWhk8dsOyAsvto7+OsNu2XVIjJ7sIXkrDqcJld22BghTW3xT3bUs6PFGrMdCRtHDNWu533+nDLxkhKBriMg/F//9k="
  },
  {
    "title": "THE FIRST DEX PLATFORM",
    "client": "HYPERSWAP",
    "category": "Corporate",
    "featured": false,
    "year": "2025",
    "description": "Promotional visual for Hyperswap, introducing its platform on the Hyperliquid blockchain as part of its launch campaign.",
    "image": "hyperswap-the-first-dex-platform",
    "size": [
      4063,
      2279
    ],
    "alt": "Dark banner reading The first DEX platform on the Hyperliquid L1 chain, beside a laptop showing the app.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/771a153b3f23424f08709bd346d504d1cd34d83f-4063x2279.jpg",
    "tint": [
      "#081609",
      "#070d09",
      "#182219",
      "#121814"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAQFCP/EACIQAAIBBAIBBQAAAAAAAAAAAAECAwAEERIFIiExMkFhcf/EABUBAQEAAAAAAAAAAAAAAAAAAAID/8QAGREAAwEBAQAAAAAAAAAAAAAAAAECESFB/9oADAMBAAIRAxEAPwDPKcVHPbK7Xa749p+KSPHyLtoqvqcU7MAInI8HFQlkfsd2z+0FLXpNRS3a0cmtyZD01+gKKtceBJaIzjY49TRTKLh//9k="
  },
  {
    "title": "LOGO",
    "client": "+82",
    "category": "Logos",
    "featured": false,
    "year": "2026",
    "description": "Logo for +82, a running club based in Seoul, South Korea.",
    "image": "82-logo",
    "size": [
      3000,
      3000
    ],
    "alt": "Black logo for +82, a flattened oval with a plus sign cut out of it.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/8c0f818f82bd70ff4b5214522780f5aa75f53e7e-3000x3000.jpg",
    "tint": [
      "#f3f3f3",
      "#f3f3f3",
      "#f2f2f2",
      "#f3f3f3"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGQABAAIDAAAAAAAAAAAAAAAAAAEGAgcI/8QAIxAAAgEEAQMFAAAAAAAAAAAAAQIAAwUGEQQHEnEUITJBUf/EABQBAQAAAAAAAAAAAAAAAAAAAAD/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwDqkkAbJ0JitRH+LA+DK9m2MtlFt9GLpzben23FbtJ8mU+w9J3tnNpVnya71qaEE0zWIDa/YG04kIvaiqNnQ17xAmIiAiIgf//Z"
  },
  {
    "title": "LOGO",
    "client": "AGENCE TALI",
    "category": "Logos",
    "featured": false,
    "year": "2024",
    "description": "Logo for Agence Tali, an influencer marketing agency based in Paris.",
    "image": "agence-tali-logo",
    "size": [
      3000,
      3000
    ],
    "alt": "Agence Tali logotype in black, the word Agence in a light script and Tali in bold.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/cfb139a56fb252256bfbb8bb6abf9b363cd6fe2c-3000x3000.jpg",
    "tint": [
      "#fafafa",
      "#f7f7f7",
      "#f9f9f9",
      "#f9f9f9"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAFwABAQEBAAAAAAAAAAAAAAAAAAQFCP/EACAQAAICAgEFAQAAAAAAAAAAAAABAgQDEQUGEiExQXH/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8A6pDaXtmVyfESu2IZY3LGDS0445aTRNa6bjZxuEr92K+OOTTQG8mmvAJuOpxpU8deOSeRQWu6b23+gCkAAAAB/9k="
  },
  {
    "title": "LOGO",
    "client": "BODA MEDIA",
    "category": "Logos",
    "featured": false,
    "year": "2026",
    "description": "Logo for Boda Media, a media outlet covering Korean news in English on social media.",
    "image": "boda-media-logo",
    "size": [
      3000,
      3000
    ],
    "alt": "Boda logotype in heavy black italic letters.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/94973d483a36477ef5272cfe4927ae9a5d81c34c-3000x3000.jpg",
    "tint": [
      "#f5f5f5",
      "#f5f5f5",
      "#f4f4f4",
      "#f4f4f4"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGAABAAMBAAAAAAAAAAAAAAAAAAIFBgj/xAAiEAABBAEEAgMAAAAAAAAAAAABAAIDEQQFBhITByEUMVH/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8A6oLgCASLKchdWLWd3Ttl2vZGPK3U8zCdCCB8d1Xf6qM+PJXZMUztx6sXRkkDt9e0G/RQhj6oWR8i7iALP2UQTREQEREH/9k="
  },
  {
    "title": "LOGO",
    "client": "HYPE",
    "category": "Logos",
    "featured": false,
    "year": "2024",
    "description": "Logo for Hype, a French media outlet based on social media.",
    "image": "hype-logo",
    "size": [
      3000,
      3000
    ],
    "alt": "Hype logotype in heavy black lowercase letters.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/f3cbfea49edbdad5512bff9cab4ba3a48e1842b3-3000x3000.jpg",
    "tint": [
      "#f0f0f0",
      "#f1f1f1",
      "#f1f1f1",
      "#f0f0f0"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGQABAAIDAAAAAAAAAAAAAAAAAAMGAQcI/8QAJBAAAQMEAQMFAAAAAAAAAAAAAQACAwQGERIhBRNBBxQiYYH/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8A6mdLGx4Y57Q48gE8lZ7jMn5t4+1U76s2O5o2SRVlRR1sQxHNE8jH4qrF6U1z9jU3N1DO+2WPI2HkFBthFDRU/taSGDdz+20N2cck48lEEyIiAiIg/9k="
  },
  {
    "title": "LOGO",
    "client": "HYPERSWAP",
    "category": "Logos",
    "featured": false,
    "year": "2025",
    "description": "Logo for Hyperswap, a decentralized cryptocurrency exchange (DEX) built on Hyperliquid.",
    "image": "hyperswap-logo",
    "size": [
      3000,
      3000
    ],
    "alt": "HyperSwap logo: two black dots next to the name.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/40d7e8caec30cc21ab5111a780487ef8264ea1c5-3000x3000.jpg",
    "tint": [
      "#f8f8f8",
      "#f8f8f8",
      "#f8f8f8",
      "#f9f9f9"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGAABAAMBAAAAAAAAAAAAAAAAAAIEBQj/xAAhEAACAQMDBQAAAAAAAAAAAAAAAQMCBBEGEiEFExQVYf/EABQBAQAAAAAAAAAAAAAAAAAAAAD/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwDqkZMObT6kmlkpv7yhyVbsKTin4iK04lh+xvXUs89wDeBS6fYeHbKJ3E02G3ukeWALoAAAAD//2Q=="
  },
  {
    "title": "LOGO",
    "client": "KULTUR",
    "category": "Logos",
    "featured": false,
    "year": "2023",
    "description": "Logo for Kultur, a media outlet covering general news and music on social media.",
    "image": "kultur-logo",
    "size": [
      1500,
      1500
    ],
    "alt": "Kultur logotype in heavy black italic letters with a registered mark.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/d657db0219dda1f24ae76756e29d35bb463370de-1500x1500.jpg",
    "tint": [
      "#f8f8f8",
      "#f8f8f8",
      "#f5f5f5",
      "#f7f7f7"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGAABAAMBAAAAAAAAAAAAAAAAAAEFBgj/xAAiEAACAQMEAgMAAAAAAAAAAAAAAgEDBAUGERJhFCEjMVH/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8A6p3G8fsFDqjA1c1400cldWLUW5fBO3LqSqsNFV7a7is+bv6sM0NURn9N10BswQiwqwsfUegBIAAAAD//2Q=="
  },
  {
    "title": "LOGO",
    "client": "MASHUP",
    "category": "Logos",
    "featured": false,
    "year": "2025",
    "description": "Logo for Mashup, a music show remixing artists’ biggest hits with the artists themselves in attendance, broadcast on YouTube and the TV channel Trace.",
    "image": "mashup-logo",
    "size": [
      3000,
      3000
    ],
    "alt": "Mashup logo in heavy condensed black letters over a slanted triangle.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/2454a4db6be643871c8d43b85776d8b7f824a9d2-3000x3000.jpg",
    "tint": [
      "#e6e6e6",
      "#e7e7e7",
      "#e2e2e2",
      "#efefef"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGgABAAEFAAAAAAAAAAAAAAAAAAYBAgQHCP/EACIQAAICAgICAgMAAAAAAAAAAAECAAMEBQYRBzESEyFBYf/EABQBAQAAAAAAAAAAAAAAAAAAAAD/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwDp3Y7PC1qq2dk1UBvX2MB3MDH5Xo76lsr2eL8W9d2AGQzzfwvL5Xq8WzWJZdm47dV1iz4L+fZMh3CvCmdXmVX8jvpFSkM1VTEk9fruBv5WDqGUgqR2CIlKq1qrStB0qgAD+RAuiIgIiIH/2Q=="
  },
  {
    "title": "LOGO",
    "client": "RUNESS",
    "category": "Logos",
    "featured": false,
    "year": "2026",
    "description": "Logo for Runess, a running news media based in Seoul.",
    "image": "runess-logo",
    "size": [
      3000,
      3000
    ],
    "alt": "Runess logotype in wide, stretched black italic letters.",
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/1ae7bd28ea758c18dfa652a91da5935285786e24-3000x3000.jpg",
    "tint": [
      "#f9f9f9",
      "#f8f8f8",
      "#f8f8f8",
      "#f8f8f8"
    ],
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGAABAQADAAAAAAAAAAAAAAAAAAQFBgj/xAAjEAABAwMCBwAAAAAAAAAAAAAAAQIEAwUREhQGExUxM0Jx/8QAFAEBAAAAAAAAAAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AOqcjJhpliWTNqSd/Lp60xoY/DU+ISN4WVFcvVbguVz5OwGyAmt0XZxGUObUrafeouXKAKQAAAAH/9k="
  },
  {
    "title": "NEXT",
    "client": "OLDPEE",
    "category": "Music",
    "featured": false,
    "year": "2024",
    "description": "Cover artwork for “Next” a single by Oldpee from the French rap group 13 Block.",
    "image": "oldpee-next",
    "size": [
      3000,
      3000
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/a24f9f225927eb0fff2a584a3cb4439ed2c9c46b-3000x3000.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGgABAAIDAQAAAAAAAAAAAAAAAAUGAQMEB//EACQQAAIBAwMDBQAAAAAAAAAAAAECAwAEEQUSIRRRYRMycYGR/8QAFgEBAQEAAAAAAAAAAAAAAAAAAgMB/8QAGBEBAQEBAQAAAAAAAAAAAAAAABEBAhL/2gAMAwEAAhEDEQA/APM9Jht+lvItcmDysqyKxbJwDz+1iDU9Ak0+eGGws0uZJtgLAk7McHPzVINzNDcqW3NlSpz2pFcQsjJ04BJOHzyKzMjPVc+sW/o6jPHDGUVWxjOefHilanV2bJYk9yaUgqeikMcqgKp3HB3DNTV8iW0EghjRVl9w2jH12pSpavyqykcjavBpSlJCP//Z"
  },
  {
    "title": "INTRODUCING ORBI CONTENT",
    "client": "ORBI CONTENT",
    "category": "Corporate",
    "featured": true,
    "year": "2024",
    "description": "Art direction for the social media channels of Orbi Content, a Paris-based visual production agency.",
    "image": "orbi-content-introducing-orbi-content-cover",
    "size": [
      3000,
      3513
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/745e977cfac2e6b3bf0f37621e639ddd110af503-3000x3513.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAXABQDASIAAhEBAxEB/8QAFwABAQEBAAAAAAAAAAAAAAAAAAYEA//EACQQAAICAQMDBQEAAAAAAAAAAAECAwQABRESITFRBhMUQWEy/8QAFgEBAQEAAAAAAAAAAAAAAAAABQYE/8QAIhEAAgEDBAIDAAAAAAAAAAAAAQIAAwQREyFBYQUxInGR/9oADAMBAAIRAxEAPwCfqX1s1Fm4sit5ys0ujpc9JWtzvDYH9Ix23/cmPTFaKzaSW8yfCC7Qx78QOvTf9ztMk9v1nqJd/ZpRxAjl26DpgNWzRSdMeuDLy181XqhVuDgHkcffU26ilSK0yVnd4wO/nGY0ZHUMjBlPYjGElt/UsUX4jDZ7k7VafT7ViKNuSHYgN9Edsor08qwG1ZUM9lFB2PYj72xjFdRiobmSptaa1CoG28xRKpQe0eK+B5xjGagwYZIH5MLoUYqrHA7M/9k="
  },
  {
    "title": "INTRODUCING ORBI CONTENT",
    "client": "ORBI CONTENT",
    "category": "Corporate",
    "featured": false,
    "year": "2024",
    "description": "Art direction for the social media channels of Orbi Content, a Paris-based visual production agency.",
    "card": false,
    "image": "orbi-content-introducing-orbi-content-1",
    "size": [
      1573,
      1334
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/774fb2b060f2e80dcc86dbaa2f4abbfee40155b6-1573x1334.png",
    "lqip": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAARCAYAAADdRIy+AAAACXBIWXMAAAPoAAAD6AG1e1JrAAAEGklEQVQ4jV2SS2/cVBiG3RZQb9DSZjL28eXYPvY4c/N4bkmmM55Mc2lCAiSohUJESyQEm0hEVWm4SW12VELQKupi5H9QygaJNf+BRRGidOQlrFgwkaDJOS+yA0Fl8S2sc/T4ec/7Sbdu3cLNmzdx+/ZtbG1tYWNjA2tra1hYWBD1ep1XKpVBsVjsT05ORmEYxp1Oh7daLVGtVlEsFjFWKKBcyGPKc7DKVEh37tzB3bt3sb29jc3NTVy+fBkrKyuYm5sTQRBwxtjAcZx+GIbR7OxsPD09zTudTgr0PA82Y5hgJtYdgi/dUUgPHjzA/fv3EUUR1tfX0ev10Gw2MT4+Lnzf55ZlDRhjB8Ber8eTs0KhANu2QQ0Ds4aCr+yz+Dp3dt/w3r17aezl5WWUy2WYpplcFq7rHgB934/q9Xpcq9V4sVhMzg6AoSbjc/oivnVOQ0qMlpaWkjdDu91GqVQCIQSZTEYQQrhpminQsqyIMRbncjnueZ7IeTkwxmAYBnJEwWtqBp/RM5AURYGqqkj+2Gg0EAQBNE3DyMiI0HWdu66bvqGmaZFhGHGpVORh55zodjto1GsYG/NgmSZcjaCqyZBUQjA6Ogpd19O4iSGlNPkWiU0+nx9YltUnhESU0nhivMEvXVwWb75xEUuLC+iGbQSVMizLhKbrkMbyeei6kVolERJTx2FwHScFWrY9UBRyAGzUa3zxpQvi5cV5zM/NYKrbQVDxYdsWTEohLXRDeA6DohComg6aFOI4oJYlNN3gmqYNNEXpaxqJbNuOa9WAz0xPiZnpHs5PhZicaKaxkyKTZNIXLR9vmQrGR88gnx2BK2fhEhleNiMaSoYvaZnBCsn081SPbMbialDh53vdFJjErfjl1C4pJ0kpPXZfwPf0OCL1OLbICVxTTuID+SQ+JifFtjvKvyurg29y2X7X0iPLtuOKX94vJWyj3ZqA7ydrRtNik5H22FHsNFX82s3hcZvhxzbDwzbDT92c+OXVSf7b693BD61cf87SI8OicX5sjDfqNdFs1NCoV1EuFUGpgX+3ReLeKfx5KcRwcw07H17FzvWrGN54B39cvyJ+31jlw9XZwcOG1Z/WSaTqekwNI1l2kcRMmqU0sSP/AYVzAn+90sTOjTUMP30fw0/ew/CjdzG89rbYuTLPeYcNfmbP93uaHBFVjVVV5YQQkQD+P4QQSDCPgPtnsNt1sDtXwpPFKp5cKGM3dMReXebwjg0eGc/1eyS7DySEq6oqDEOHQY3U6mkglQB6GLCegSicwt6kjr26DO4cEzCPcFiHBo+MZ/tdkomyRIkVReG6poliIY8g8MFsO4XJspzOP8BDgHkYvHQau1MO9iZ0cOeoAD3EYUn7QDkTZRUllmWZG4YuarUA51oT8HLuU8C/AVmkLgTWa+EnAAAAAElFTkSuQmCC"
  },
  {
    "title": "INTRODUCING ORBI CONTENT",
    "client": "ORBI CONTENT",
    "category": "Corporate",
    "featured": false,
    "year": "2024",
    "description": "Art direction for the social media channels of Orbi Content, a Paris-based visual production agency.",
    "card": false,
    "image": "orbi-content-introducing-orbi-content-2",
    "size": [
      1573,
      1334
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/c144632589030070ebdaa9290f1a24a4f72f3016-1573x1334.png",
    "lqip": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAARCAYAAADdRIy+AAAACXBIWXMAAAPoAAAD6AG1e1JrAAAEb0lEQVQ4jVXS22/bVBwHcJdu07Rbu9CuuTmO46SxEydxYufSOG5sN0uddk3peknX29gGoyvTVk0bm4oY2rhpEhJCSMjKEw/8EYhJSPwLPG7DihCvPDEkHnrOFyWDSTz8dM7L76Pv75wfY9RqmNZ1mP2zOoUpTYWazUCR07RS1Ehndcm7c+t9d3FxoZvL5Xosy5JAIEDD4TA4jgPLspiYmIDP58Po6CgY27bRtC0sWXXs2NO4YhtYLRdgJePULqrk9t5178snn7qXLnW6pVKpx/M8CYVCNBKJgOf5Aer3+3H27FmMjIyAsS0L85aJ63oRn5dlfD0l44tCAntCgM5nRLKzvup9dHDPvbG723UcpydJEmFZlkajUQiCMECDwSDGxsYGKRk1r2BazWMzn8YH2RgOUhzuxIPYYsfpFBciSlry5luO+/jRo+7+/n7PMAwSi8VoLBZDIpEYoP3x+2P3izGVFJxyHltNCzfaTazqJVQmk0jHRcon0sTPCp4opd39/VvdBw8e9JaXl0kmk6HJZBKKoiCXy6Gf9jV4f87E/ZU2Pn7vGp7cvoGddhtSpYH47Cblz28SX0r3xsO8W9K07uLiYm9tbY0YhkH7kGEYME0TsiwjFAoN3pL5ZHEODzc2cHd7Bx92VrBhWdDsBWidXZqa2yL+VMUbD0TcoN8/+OX2wgJxHIdWKpXXYKlUGiTtJ2a2DR3vNhro1E3MaQU0lSxaNQNzTotWqzWSSooeF4m4E+Pj3RjP92q1GjnfaFC9WkWtv271OmZmbFxcWsK1q1fBtLNZXM6rWCpWMatPY9OycLNhYW/+PO3YBplRMp4SF9xwONwVBKFXKBRIpVKhqqahoKrQDQOzrRa2dnZw9949ME5WwUpJR8uaw/LFDvYureP20gXstR263TTJhXLem05PunNSrNvRsr3NWoVsV4t0vZSHI4uwZAkNNY+2Vcfba6tgjFIJtl6DrtdhmTacxgxapoFmtUxNVSFlWfIak5z7nTTR/ak62fuxoZKneor+oMXwfTqIrxLn8DgRwEMxjM+UBJhMNoNcLgu1kEdNr8K26jDrBqqVElUyMhGTSc8RIu4vsZPdv7O+3p+VCHmpBenL7Bj+yI7hdzWAXzUWzzLjeC6cACNJIrKZzABbWX4LVy5vYmN9FS2nSdVCnsQTCa/Jh91n/PEu4kd7RDxJiHSaEvEUiHQah7k3caiMDe6UHwYjZ2QUixqMWhUN28Rsw4Zdn0a5qFFxcpJwHOc1IgH3BXekC26oh+gbBNFh2m+m/BFQ/uirig4DHANGnRSgpCSkUiKEeByxuIAozyPMsjQYCpFAMOTNBCfcF2wfZHrgmFdg8gRo6gwQPwZwQwNsAB5ERrHNjsEMT6AsRFFTZBRTIsRwiGYD54geOuftBn3ub9zwv+AQIcIxeqj5cVjlQNNngOgbr1HmOTeMn9lj+DZ8Cgcii7t6Ae9oMtaifnozNEK+CZ/2nkaOu39xQ136X8LYMCXyGZCcD0gc/1/CfwATp0SfWZ3lUAAAAABJRU5ErkJggg=="
  },
  {
    "title": "INTRODUCING ORBI CONTENT",
    "client": "ORBI CONTENT",
    "category": "Corporate",
    "featured": false,
    "year": "2024",
    "description": "Art direction for the social media channels of Orbi Content, a Paris-based visual production agency.",
    "card": false,
    "image": "orbi-content-introducing-orbi-content-3",
    "size": [
      3000,
      3000
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/cabc337c7265787b65eb63e4aa67a83321cdd128-3000x3000.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAUABQDASIAAhEBAxEB/8QAGQABAAMBAQAAAAAAAAAAAAAAAAQGBwUI/8QAJxAAAQQBAwMDBQAAAAAAAAAAAQIDBAUABhEhBzFRExQyEiJBgaH/xAAXAQEBAQEAAAAAAAAAAAAAAAADBAYH/8QAHhEAAgMAAQUAAAAAAAAAAAAAAQIAAwQREjFScZH/2gAMAwEAAhEDEQA/ALdqzrRWVto/U0sN6xtGtwpHwSkjyTlcr+t1zFJkX+nPTgAblxlXIHnnvmYdbpsN6xi2sCJ7GzkrPrutr4X+sojlhKkOwIcie89DU4kFtSuACecCpktQOvaVas9uW002jhhPbmmNeUeo6luwrn1lhRKfuQdwR3H9xkTSytKaao41dXvRmWUpC/p335I55xhm2vyEQY9BHIrPwzDbOrh2QQJrCXQj47/jIY0xUBSVezb3T2PjGMzCWuo4BM6xbmpd+pkBPoTtAAAAdhjGMGWT/9k="
  },
  {
    "title": "24H AVEC LES ESPOIRS",
    "client": "ZACK NANI",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnail for Zack Nani’s vlog, in which he spends 24 hours with France’s U21 national football team.",
    "image": "zack-nani-24h-avec-les-espoirs",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/42cc8a0e0b7e406bc5d57da8a82c61c431d77c8d-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAUCAwQG/8QAIhAAAQQCAQQDAAAAAAAAAAAAAQACAwQFERIGEyFRIjFB/8QAFQEBAQAAAAAAAAAAAAAAAAAABQb/xAAeEQACAQQDAQAAAAAAAAAAAAABAgMABBEhBQZBEv/aAAwDAQACEQMRAD8A5W31DRzVgzV6wqXd7fKD+JBFmLsD3TxcPi/XIDzv2rMBDHNiy+Rgc52gT7Cfw46oOAEDNHSaupouGkKLlvre/Kn7vky5VGUaHgqWLsvvVBYtWX92QklCz3WNrWHRwAMYPoBCnJuyXgkYI2BnWzR7XS53GK//2Q=="
  },
  {
    "title": "KC Worlds 2026 Extras",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnails for KC Worlds 2026 Extras, a series of short bonus videos featuring Karmine Corp’s reactions to the Swiss Stage draws and Caliste’s meeting with Ruler.",
    "image": "karmine-corp-kc-worlds-2026-extras-cover",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/836113ecc7f79a96cb5308c2f9bff76b687fa803-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwABAQEBAAAAAAAAAAAAAAAABQAEBv/EACUQAAICAgEDAwUAAAAAAAAAAAEDAgQAEQUGEhMUFSEiMUFRgf/EABUBAQEAAAAAAAAAAAAAAAAAAAUG/8QAHREAAgICAwEAAAAAAAAAAAAAAQIABQMSBBExsf/aAAwDAQACEQMRAD8AK6Z5FUqlgNRBaIHUZfn+4vynUHGppwoUa8222LBkyP21+sWq1Kw47QQrRTs/QPnNVWjV9uW30yfIF/Euwbyq5FWmbIcrsSSYIbB0UDoeTkFdP8e5CmzsBBnEHxkDYywa4TKyzuJOpEZYmleyqBv9g73BLE6z/9k="
  },
  {
    "title": "KC Worlds 2026 Extras",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnails for KC Worlds 2026 Extras, a series of short bonus videos featuring Karmine Corp’s reactions to the Swiss Stage draws and Caliste’s meeting with Ruler.",
    "card": false,
    "image": "karmine-corp-kc-worlds-2026-extras-1",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/0fb592728f9259e742f839f679b94ba5d3e46891-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAUGBP/EACEQAAEDBAMAAwAAAAAAAAAAAAECAwQABRESBhQhFTFR/8QAFgEBAQEAAAAAAAAAAAAAAAAABQQG/8QAGxEBAQADAAMAAAAAAAAAAAAAAQIABREDBCH/2gAMAwEAAhEDEQA/AITinJXLH8j3GkvEgGOEjICvyn935yxPtzDkeIUTQML2RgGq+NbYXQSeoxkNZzoPvFbWLbCXa21KiMFQbznQVrfZ10eam7XvcFdhUHwyWsdutlxtrUmYoJkKzuB57RSKQNX3AnwbHweUVfGsJAHB63NqvM//2Q=="
  },
  {
    "title": "KC Worlds 2026 Extras",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnails for KC Worlds 2026 Extras, a series of short bonus videos featuring Karmine Corp’s reactions to the Swiss Stage draws and Caliste’s meeting with Ruler.",
    "card": false,
    "image": "karmine-corp-kc-worlds-2026-extras-2",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/f7d87ae4f584c23626f5a80c32dcb8da41630ad2-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAQFBv/EACEQAAEEAgICAwAAAAAAAAAAAAECAwQRAAUSEwYhI0Fx/8QAFwEAAwEAAAAAAAAAAAAAAAAAAgQFBv/EACARAAIBBAEFAAAAAAAAAAAAAAECAAMEBREGEiEiQWH/2gAMAwEAAhEDEQA/AEp8zTaRgJ7eMgpoIqyMnr8n1m4kxpOxQtPR6SmvX7mrgwIj0jsdjMrWpuyVIBs5VXq4AYNQ4/qq+MZp7nEJVqF3c7MmNmKgAYIND1qJHZR5gDsRxstUBZT94YjvkIizg3HQlpvgDxQABeGM0sd4DTQW5hdoekAdvgn/2Q=="
  },
  {
    "title": "COD IS LIFE",
    "client": "GOTAGA",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnail for \"COD IS LIFE\", Gotaga’s documentary about the role Call of Duty has played throughout his life.",
    "image": "gotaga-cod-is-life",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/a2349a25edae7060180190ffdeb42ba56ceaa1c0-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAUGB//EACAQAAICAgICAwAAAAAAAAAAAAECAwQAEQUxBhITMmH/xAAXAQADAQAAAAAAAAAAAAAAAAAAAwUG/8QAHxEAAQIGAwAAAAAAAAAAAAAAAQACAwQREkFRBRTB/9oADAMBAAIRAxEAPwDJPH+CS3dWIlQBssx+oGOJfC3p8fPLLdSwwf3C7Owv5k5w9yxA4+KVl66yi5fkLZhjBnbXqMq9kggjHq1F8JttBvG0nSkZQWEqKN6AfvDEVieV5WLOxOGPPIuGEGchtNLV/9k="
  },
  {
    "title": "01NET AWARDS 2024",
    "client": "01NET",
    "category": "Corporate",
    "featured": true,
    "year": "2024",
    "description": "Designed a range of visual assets for the 2024 01net Awards, celebrating the year’s best tech products.",
    "image": "01net-01net-awards-2024-cover",
    "size": [
      1500,
      1000
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/1df584d23a13835a12964918865938ce0e8a20d9-1500x1000.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAANABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAMEBQj/xAAfEAACAgIDAAMAAAAAAAAAAAABAgADBBEFBiESFZH/xAAXAQADAQAAAAAAAAAAAAAAAAACAwQF/8QAGhEAAgMBAQAAAAAAAAAAAAAAAAECAwQScf/aAAwDAQACEQMRAD8A516/xH2/K0YhcVGxSfkZT2TrFvBWMRlU3Ko90wB/Iu5Tj5tQoZq2QeMp0ZicjbbblO1tju29bY7iKpKRq7s8qH4xi3HQ9hIxCHwidapH/9k="
  },
  {
    "title": "01NET AWARDS 2024",
    "client": "01NET",
    "category": "Corporate",
    "featured": false,
    "year": "2024",
    "description": "Designed a range of visual assets for the 2024 01net Awards, celebrating the year’s best tech products.",
    "card": false,
    "image": "01net-01net-awards-2024-1",
    "size": [
      1500,
      1000
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/b8352d7a45ec92d6db59bfffe7b229f9d03db9ec-1500x1000.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAANABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAMFBAf/xAAgEAADAAIBBQEBAAAAAAAAAAABAgMABAUGERIhMROB/8QAFgEBAQEAAAAAAAAAAAAAAAAAAwQF/8QAHREAAgIBBQAAAAAAAAAAAAAAAAIBBFEDERRBkf/aAAwDAQACEQMRAD8A4LrdMc1z2vr7c5R/JgFViwX1jqdA8vJlETCjHuSBQDsB6yXR6zZJztVUHwBiMxb97yI8di39c5MrO3ceGjYrzoTvgZyEL8ftPrbPiKp6YA98MlO7OxZ2LMfpJwxITIfKc//Z"
  },
  {
    "title": "01NET AWARDS 2024",
    "client": "01NET",
    "category": "Corporate",
    "featured": false,
    "year": "2024",
    "description": "Designed a range of visual assets for the 2024 01net Awards, celebrating the year’s best tech products.",
    "card": false,
    "image": "01net-01net-awards-2024-2",
    "size": [
      1500,
      1000
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/dd5c02f58f701693e45d10cd780acb2a716fe986-1500x1000.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAANABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAQFAwj/xAAfEAACAgIDAAMAAAAAAAAAAAABAgADBREEBiESImH/xAAWAQEBAQAAAAAAAAAAAAAAAAADBAX/xAAcEQACAgIDAAAAAAAAAAAAAAABAgAEAyERElH/2gAMAwEAAhEDEQA/AOd8fjMj2XlpVxkraxFAJ8UAShlOi5XFAM7UsfiXIDjwCTHDU3KKXdP1TqKZK64EA33Nvz7OTJ1ZmOjqaNiucB58mQvYDRIhEtmEToIYtPP/2Q=="
  },
  {
    "title": "01NET AWARDS 2024",
    "client": "01NET",
    "category": "Corporate",
    "featured": false,
    "year": "2024",
    "description": "Designed a range of visual assets for the 2024 01net Awards, celebrating the year’s best tech products.",
    "card": false,
    "image": "01net-01net-awards-2024-3",
    "size": [
      1500,
      1000
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/2c5dc591c961c9d8a5d7e931f81f549150c786e1-1500x1000.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAANABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAQFAwj/xAAhEAACAQQBBQEAAAAAAAAAAAABAwIABAUREgYTITFBYf/EABYBAQEBAAAAAAAAAAAAAAAAAAMEBf/EAB0RAAICAQUAAAAAAAAAAAAAAAABAgQDERIhMVH/2gAMAwEAAhEDEQA/AOcLe2vc7eKSqKy0Q/IjQqtl+h8rh7EXrSqSdciRMbFS2r7bohcpRI+g6pbJudxEC90onxqUyRU6lKXT4NGxXeB6+GUXy17FFJbopNiDVqZ//9k="
  },
  {
    "title": "01NET AWARDS 2024",
    "client": "01NET",
    "category": "Corporate",
    "featured": false,
    "year": "2024",
    "description": "Designed a range of visual assets for the 2024 01net Awards, celebrating the year’s best tech products.",
    "card": false,
    "image": "01net-01net-awards-2024-4",
    "size": [
      1500,
      1000
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/b368b684c556857a499e832a75def68fdc04188a-1500x1000.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAANABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAQFAwj/xAAjEAACAQQBAwUAAAAAAAAAAAABAgMABAURIQYSIgcTMTJi/8QAFgEBAQEAAAAAAAAAAAAAAAAAAwQF/8QAHREAAgIBBQAAAAAAAAAAAAAAAAECBAMREhQxUf/aAAwDAQACEQMRAD8A58x+FyvUrBrWKNvbAQnYWqFx6fZq1LmMQydn31IBripLF4JFWCWSMfltUnf3NxGfG5n8jztzzUylOXTNGxXeB6+GcjvE7RuR3KdGikdk/JO6KXYg+VM//9k="
  },
  {
    "title": "01NET AWARDS 2024",
    "client": "01NET",
    "category": "Corporate",
    "featured": false,
    "year": "2024",
    "description": "Designed a range of visual assets for the 2024 01net Awards, celebrating the year’s best tech products.",
    "card": false,
    "image": "01net-01net-awards-2024-5",
    "size": [
      1500,
      1000
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/63904473ae2e97fd3c81d8071d5eeffb8a7fabc3-1500x1000.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAANABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAQFAwj/xAAkEAACAQMDAwUAAAAAAAAAAAABAgMABBEFEiEGByITJDFBUf/EABYBAQEBAAAAAAAAAAAAAAAAAAMEBf/EABwRAAICAgMAAAAAAAAAAAAAAAABAgQDERIxQf/aAAwDAQACEQMRAD8A5707R9U6nl9pHGzRKATkLxVK77e6zZxGVDBKqgltsg8cVHbfBKqwyPGPva2M0pfzzx8LcT+XzlzzUylOXTNGxXeB7fhl6zKSpIyOKKSyf2il4INWpn//2Q=="
  },
  {
    "title": "INTRODUCTION À ChatGPT",
    "client": "FRED",
    "category": "Thumbnails",
    "featured": false,
    "year": "2024",
    "description": "YouTube thumbnail for FRED’s beginner’s guide to ChatGPT.",
    "image": "fred-introduction-a-chatgpt",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/f3b97082ef94d7837e5287d10045a3bca1ee5e02-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAYDBAUI/8QAIxAAAQMEAgEFAAAAAAAAAAAAAwECBAAFBhESIQciIzFRof/EABUBAQEAAAAAAAAAAAAAAAAAAAME/8QAHhEAAQQBBQAAAAAAAAAAAAAAAQACAxEEBRIxcdH/2gAMAwEAAhEDEQA/ALPj8bbJjkdshRGlFbzJtd8VWnGPcYluhuZFcMY1956MTW3fVc1YhMkkkuY85FZyTrlT3mhyjhjeMjmuRnSouqlM20lpCGbSXzTsyGyEAcjr1ZPlLFH3LLj3CFFK8UsbDeldaVflPyipIF0nOhAV0kirx12tFI2YUrnY5Bq1/9k="
  },
  {
    "title": "LEC VOICE COMMS",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnail for Karmine Corp’s LEC playoffs voice comms video.",
    "image": "karmine-corp-lec-voice-comms",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/0be980743344d144c212bf1f3c017de2cb6e6ab4-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAQFBgf/xAAkEAACAQIFBAMAAAAAAAAAAAABAgMABQQGERIhBxNBURYxcf/EABYBAQEBAAAAAAAAAAAAAAAAAAYEBf/EACIRAAEDAwMFAAAAAAAAAAAAAAEAAxECBBIFITEGExQjQf/aAAwDAQACEQMRAD8AidPPj9qSabGdw95dgJ0OlT7rgMuT3oNIswDuQNvn0axcEjuh3Mx04HNOLNIJ0Ac8EEftPX+m4aL3cMnlS0avlFsaBiOEzmbK4W6EWzCTvhtg0J9+aK6Vl3EyzWqFpX3N9akCiiHkuMeqAcdvq1KrFt05jaV//9k="
  },
  {
    "title": "NOUVEAU TALENT : JULIA",
    "client": "AGENCE TALI",
    "category": "Social Media",
    "featured": false,
    "year": "2026",
    "description": "Social media announcement template for Agence Tali, designed to introduce each new talent joining the agency.",
    "image": "agence-tali-nouveau-talent-julia",
    "size": [
      1080,
      1354
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/e020aa378718cd26f0bfaf3f64454c7948f4bbe1-1080x1354.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAYCBAcF/8QAKBAAAQMEAAQGAwAAAAAAAAAAAQIDBAAFBhESEyFBBxQxM2FxNFFy/8QAGAEAAwEBAAAAAAAAAAAAAAAAAQQGAAP/xAAfEQABBAEFAQAAAAAAAAAAAAAAAQIEEQMFExUhMWH/2gAMAwEAAhEDEQA/AMjizERZLzEmOHFIURsHWqdcPxiBloUptcoONgFxk9PXuKQb2jl3W4qb2SlzhHXua0rw4yNdiu6R5NbzzsYJKW/j91ScxJ+i2y0z7OLIzaMjkwoYVy2tA7OzvvRVrPryZ2W3GQ4zylLc6oPaihy8k2y0W7rPckPqWlITtzmK+TTFh96eavLsh9RBLfCkUpve4r7rqxfyWv5q7TRo3XQmuV1WUsgdVLvEp8knjWTuioSPeX90VzXR49+BTI6j/9k="
  },
  {
    "title": "NOUS FAISONS PEAU NEUVE",
    "client": "AGENCE TALI",
    "category": "Corporate",
    "featured": false,
    "year": "2025",
    "description": "Social media announcement template for Agence Tali, designed to introduce each their brand new art direction.",
    "image": "agence-tali-nous-faisons-peau-neuve",
    "size": [
      1080,
      1350
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/ed7723a7f495b7a2c0c8792c5ed1602a0dcae72d-1080x1350.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAZABQDASIAAhEBAxEB/8QAGgAAAgIDAAAAAAAAAAAAAAAAAAUCAwQGCP/EACQQAAICAAMJAQAAAAAAAAAAAAABAgMEBTEGERITFCEzUXFB/8QAFwEBAQEBAAAAAAAAAAAAAAAAAQQCBv/EABsRAAICAwEAAAAAAAAAAAAAAAABEhQCAwRR/9oADAMBAAIRAxEAPwDmcBvkyyx3QWYczdJNNrRP2MLsFs9XXKfW3ze/tGC7ldfLwzI1lNoDIxywyxMuidjo/OZqA1sgkV8LJSqnBJyi0n7RYvIvoyzbw1fTsnya00iSTE/CwL46ANPWE2f/2Q=="
  },
  {
    "title": "KARMINE LIFE WORLDS 2026",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": true,
    "year": "2026",
    "description": "YouTube thumbnail for esports organization Karmine Corp, for a video recapping their journey at the 2026 League of Legends Worlds. Multiple versions were tested through A/B testing.",
    "image": "karmine-corp-karmine-life-worlds-2026-cover",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/cb5c51cf8c719d4d1c16b865433642d9dbbf2cbe-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwABAQEBAAAAAAAAAAAAAAAAAAcDBv/EACUQAAEDAwMDBQAAAAAAAAAAAAECAxEABAUGEjEhIjJBUXGhsf/EABYBAQEBAAAAAAAAAAAAAAAAAAUCBP/EAB4RAAICAAcAAAAAAAAAAAAAAAECAAMEERITIXHh/9oADAMBAAIRAxEAPwDbTOS0xjbK5aRdJcS4dizsKjB4Ipj7fSWGeU8Lpb0r3KBb8p4j4qMaTzN+3ZIQi4ISjxG1PT6rqEZG6VKVOyD3QUjn34oWwOjaQBl35GKsU9vMqStY6WdgpeDYT2gKaAJj1pUFy6zdX7jr/cs9JiPylaFpDAEy9yyf/9k="
  },
  {
    "title": "KARMINE LIFE WORLDS 2026",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnail for esports organization Karmine Corp, for a video recapping their journey at the 2026 League of Legends Worlds. Multiple versions were tested through A/B testing.",
    "card": false,
    "image": "karmine-corp-karmine-life-worlds-2026-1",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/30d1770b3270724d28dcbebc7255abc8dce6bd10-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAUGAgT/xAAmEAABAwMDAgcAAAAAAAAAAAABAgMEAAURBhIxEyIjQVFxkbHB/8QAFQEBAQAAAAAAAAAAAAAAAAAABQT/xAAiEQABBAECBwAAAAAAAAAAAAABAAIDETEEUQUSFCFBYdH/2gAMAwEAAhEDEQA/ANWrTem4phqmyRJU2PGKCcLz6e1MJFs0lHiSE2JIYnOjAcdzjbn7qCstxlNQkpQ6QlKTjtB/K6258kqCS5lJ7iNo5+KvdFMH12q9z8Q/XBw5qwB42TLVdriTLqHYnQKOmkE78ZUOaKmrm849MWtxWVHz4opnTwFsTRQx7Rs3Ey+RziMlf//Z"
  },
  {
    "title": "KARMINE LIFE WORLDS 2026",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnail for esports organization Karmine Corp, for a video recapping their journey at the 2026 League of Legends Worlds. Multiple versions were tested through A/B testing.",
    "card": false,
    "image": "karmine-corp-karmine-life-worlds-2026-2",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/4c161bd99f505c29d6635bb6e04d0b4249c98485-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAQFAf/EACIQAAICAQMEAwAAAAAAAAAAAAECAwQABRFBBhIxURQhcf/EABYBAQEBAAAAAAAAAAAAAAAAAAYEBf/EAB4RAAICAQUBAAAAAAAAAAAAAAECAyEABAURElFB/9oADAMBAAIRAxEAPwDKHSBkum9qdmRp2UGMCTtQj1t7y3a0KGwIo5VLAR7NIkoBB4yJ8yc6rOrSFgG8EA45ctzBFIYD64UYtfbnaTuWs8+1yPmHV3BIkEXTzy+LvFLKajRlMDSse3wWG52/cMap3LDVkLSknbnDLlMiKFAFZlyaZJHLkm8//9k="
  },
  {
    "title": "KARMINE LIFE WORLDS 2026",
    "client": "KARMINE CORP",
    "category": "Thumbnails",
    "featured": false,
    "year": "2026",
    "description": "YouTube thumbnail for esports organization Karmine Corp, for a video recapping their journey at the 2026 League of Legends Worlds. Multiple versions were tested through A/B testing.",
    "card": false,
    "image": "karmine-corp-karmine-life-worlds-2026-3",
    "size": [
      1920,
      1080
    ],
    "rawUrl": "https://cdn.sanity.io/images/5oiotfzo/production/26471626e4562757db6d8e6cb12faef84774a937-1920x1080.jpg",
    "lqip": "data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAALABQDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAUHBAb/xAAkEAACAgEBCAMAAAAAAAAAAAABAgMEABEFBhITISIxQUJhcf/EABYBAQEBAAAAAAAAAAAAAAAAAAMCBP/EACARAAIBBAEFAAAAAAAAAAAAAAECAwAEEUEhUXGR0eH/2gAMAwEAAhEDEQA/ANtPcVrl0bQme1zHQFFeThXr6x1c3OnsCGOSu7AR6PJHLoQfWd9WiSSpdV1BAYafWMJ1AqR6ADuHjNT3cjSFs9dnYxRRQRpEECjWhrmonehubOsGtYW/zFA+PF0/cMuARXUFlUnTyRhlLezqAA58/KR4bVmJNvHnsfdf/9k="
  }
];

export const WORKS: WorkItem[] = INITIAL_WORKS.map((w) => ({
  ...w,
  thumb: w.rawUrl ? `${w.rawUrl}?${THUMB_QUERY}` : `/work/thumb/${w.image}.jpg`,
  full: w.rawUrl ? `${w.rawUrl}?${FULL_QUERY}` : `/work/${w.image}.jpg`,
}));

export const workIndicesForCategory = (category: string | null): number[] =>
  WORKS.flatMap((w, idx) => ((category === null ? w.featured : w.category === category && w.card !== false) ? [idx] : []));

export const yearOfWork = (w: WorkItem): string => w.year ?? w.title.match(/\b20\d\d\b/)?.[0] ?? "";

export const BRAND_GROUPS: BrandLogo[][] = [
  [
    { name: "TF1", src: "/img/brands/tf1.svg" },
    { name: "adidas", src: "/img/brands/adidas.svg" },
    { name: "Kultur", src: "/img/brands/kultur.svg" },
  ],
  [
    { name: "Ubisoft", src: "/img/brands/ubisoft.svg", scale: 1.1025 },
    { name: "Karmine Corp", src: "/img/brands/karmine.svg" },
    { name: "Popcorn", src: "/img/brands/popcorn.svg" },
  ],
  [
    { name: "Keleops", src: "/img/brands/keleops.svg" },
    { name: "Ligue 1", src: "/img/brands/ligue1.svg" },
    { name: "Webedia", src: "/img/brands/webedia.svg", scale: 1.1025, up: 2 },
  ],
];

export const ABOUT_CONTENT = {
  "bio": [
    "I’m a French freelance graphic designer based in Seoul, with nearly a decade of experience in the creative industry. My journey started at 14, making Call of Duty thumbnails.",
    "What began as a space for experimentation gradually grew into a career shaped by internet culture, visual storytelling, and a constant curiosity for image-making.",
    "Today, I collaborate with brands and public figures across entertainment, music, and Web3. Working across these different worlds allows me to explore new aesthetics and develop a visual approach tailored to each project.",
    "Combining art direction and graphic design, I create distinctive visual identities and experiences that give ideas their own voice.",
    "Outside of work, I’m passionate about design in all its forms, architecture, fashion, photography, and sport, especially running. I love observing the world around me and trying to understand it."
  ],
  "languages": [
    "French",
    "English"
  ],
  "services": [
    "Visual Identity",
    "Art Direction",
    "Social Media Design",
    "Template Design",
    "YouTube Video Assets",
    "YouTube Thumbnails",
    "Pitch Deck Design",
    "Print Design"
  ],
  "credit": {
    "role": "Webdesign & Development",
    "name": "Evan Fasquelle",
    "url": "https://www.linkedin.com/in/evan-fasquelle/"
  }
};

export const CLIENTS: ClientEntry[] = [
  {
    "name": "01net",
    "category": ""
  },
  {
    "name": "Agence Tali",
    "category": ""
  },
  {
    "name": "Aminematue",
    "category": ""
  },
  {
    "name": "Annatituude",
    "category": ""
  },
  {
    "name": "Brak",
    "category": ""
  },
  {
    "name": "Brandon Le Proktor",
    "category": ""
  },
  {
    "name": "Bruce Grannec",
    "category": ""
  },
  {
    "name": "Ciryl Gane",
    "category": ""
  },
  {
    "name": "EA Sports",
    "category": ""
  },
  {
    "name": "Edenlz",
    "category": ""
  },
  {
    "name": "eLigue 1",
    "category": ""
  },
  {
    "name": "Fares Salvatore",
    "category": ""
  },
  {
    "name": "Fianso",
    "category": ""
  },
  {
    "name": "Gotaga",
    "category": ""
  },
  {
    "name": "Hasheur",
    "category": ""
  },
  {
    "name": "Helydia",
    "category": ""
  },
  {
    "name": "Hyperswap",
    "category": ""
  },
  {
    "name": "Idreau",
    "category": ""
  },
  {
    "name": "Ikuzo!",
    "category": ""
  },
  {
    "name": "JK Groupe",
    "category": ""
  },
  {
    "name": "Journal du Geek",
    "category": ""
  },
  {
    "name": "Karmine Corp",
    "category": ""
  },
  {
    "name": "Kings League",
    "category": ""
  },
  {
    "name": "Kultur",
    "category": ""
  },
  {
    "name": "MMA Arena",
    "category": ""
  },
  {
    "name": "Ninho",
    "category": ""
  },
  {
    "name": "Orbi Content",
    "category": ""
  },
  {
    "name": "Pape San",
    "category": ""
  },
  {
    "name": "Peggy Gou",
    "category": ""
  },
  {
    "name": "Play Two",
    "category": ""
  },
  {
    "name": "Popcorn",
    "category": ""
  },
  {
    "name": "Presse Citron",
    "category": ""
  },
  {
    "name": "Salahdine Parnasse",
    "category": ""
  },
  {
    "name": "Sasso",
    "category": ""
  },
  {
    "name": "Seth Gueko",
    "category": ""
  },
  {
    "name": "Skyyart",
    "category": ""
  },
  {
    "name": "TF1",
    "category": ""
  },
  {
    "name": "TFX",
    "category": ""
  },
  {
    "name": "Ubisoft",
    "category": ""
  },
  {
    "name": "Wartek",
    "category": ""
  },
  {
    "name": "Webedia",
    "category": ""
  },
  {
    "name": "WRLD Mag",
    "category": ""
  },
  {
    "name": "Yass Encore",
    "category": ""
  },
  {
    "name": "Zack Nani",
    "category": ""
  }
];

export const CONTACT = {
  email: "hi@6g-studio.com",
  instagram: "@6g.studio",
  x: "@vdvisuals",
  whatsapp: "+33 7 68 76 05 53",
  phone: "+33768760553",
  linkedin: "https://www.linkedin.com/in/6g-studio",
};

const SANITY_PROJECT = "5oiotfzo";
const SANITY_DATASET = "production";
const SANITY_VERSION = "2025-02-19";
const SANITY_TIMEOUT = 3000;
const BRAND_GROUP_SIZE = 3;

const SANITY_QUERY = `{
  "projects": *[_type == "project" && count(visuals) > 0] | order(coalesce(order, 9999) asc, _createdAt desc) {
    title, client, category, year, description,
    visuals[] { featured, alt, "url": asset->url, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height, "lqip": asset->metadata.lqip }
  },
  "clients": *[_type == "client"] | order(lower(name) asc).name,
  "logos": *[_type == "logo" && defined(image)] | order(coalesce(order, 9999) asc) { name, scale, up, "src": image.asset->url },
  "about": *[_id == "about"][0] { bio, languages, services },
  "contact": *[_id == "contact"][0] { email, phone, linkedin, x, instagram }
}`;

const slugify = (text: string): string =>
  text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

interface SanityProject {
  title: string;
  client?: string;
  category: string;
  year?: string;
  description?: string;
  visuals: Array<{
    featured?: boolean;
    alt?: string;
    url: string;
    w: number;
    h: number;
    lqip?: string;
  }>;
}

function mapProjects(projects: SanityProject[]): WorkItem[] {
  const seenSlugs = new Set<string>();
  const items: WorkItem[] = [];
  for (const proj of projects) {
    if (!(CATEGORIES as readonly string[]).includes(proj.category)) continue;
    const base = slugify(`${proj.client ?? ""} ${proj.title}`) || "visual";
    proj.visuals.forEach((vis, idx) => {
      const candidate = proj.visuals.length === 1 ? base : `${base}-${idx || "cover"}`;
      let unique = candidate;
      for (let k = 2; seenSlugs.has(unique); k++) unique = `${candidate}-${k}`;
      seenSlugs.add(unique);
      items.push({
        title: proj.title,
        client: proj.client ?? "",
        category: proj.category as Category,
        featured: !!vis.featured,
        ...(proj.year ? { year: proj.year } : {}),
        ...(proj.description?.trim() ? { description: proj.description.trim() } : {}),
        ...(idx ? { card: false } : {}),
        image: unique,
        size: [vis.w, vis.h],
        ...(vis.alt ? { alt: vis.alt } : {}),
        thumb: `${vis.url}?${THUMB_QUERY}`,
        full: `${vis.url}?${FULL_QUERY}`,
        ...(vis.lqip ? { lqip: vis.lqip } : {}),
      });
    });
  }
  return items;
}

async function computeLqipTint(lqipUrl: string): Promise<[string, string, string, string]> {
  const img = new Image();
  img.src = lqipUrl;
  await img.decode();
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, w, h).data;
  const corners: [number, number, number, number][] = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const bucket = corners[(y < h / 2 ? 0 : 2) + (x < w / 2 ? 0 : 1)];
      const idx = (y * w + x) * 4;
      bucket[0] += data[idx];
      bucket[1] += data[idx + 1];
      bucket[2] += data[idx + 2];
      bucket[3]++;
    }
  }
  const hex = (v: number) => Math.round(v).toString(16).padStart(2, "0");
  return corners.map(([r, g, b, count]) => `#${hex(r / count)}${hex(g / count)}${hex(b / count)}`) as [
    string,
    string,
    string,
    string,
  ];
}

function groupBrandLogos(logos: BrandLogo[]): BrandLogo[][] {
  const out: BrandLogo[][] = [];
  for (let i = 0; i < logos.length; i += BRAND_GROUP_SIZE) {
    out.push(Array.from({ length: BRAND_GROUP_SIZE }, (_, j) => logos[(i + j) % logos.length]));
  }
  return out;
}

const CONTACT_PATTERNS = {
  email: /^[^\s<>"@]+@[^\s<>"@]+$/,
  phone: /^\+?[\d\s().-]{6,}$/,
  linkedin: /^https:\/\/[^\s<>"]+$/,
  x: /^@?[\w.]+$/,
  instagram: /^@?[\w.]+$/,
} as const;

export async function fetchSanityData(): Promise<void> {
  // Compute tints for any embedded items that only have lqip
  await Promise.all(
    WORKS.map(async (w) => {
      if (!w.tint && w.lqip) {
        const lqip = w.lqip;
        delete w.lqip;
        w.tint = await computeLqipTint(lqip).catch(() => undefined);
      }
    }),
  );

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SANITY_TIMEOUT);
  try {
    const endpoint = `https://${SANITY_PROJECT}.apicdn.sanity.io/v${SANITY_VERSION}/data/query/${SANITY_DATASET}?query=${encodeURIComponent(SANITY_QUERY)}`;
    const res = await fetch(endpoint, { signal: controller.signal });
    if (!res.ok) throw new Error(String(res.status));
    const { projects, clients, logos, about, contact } = (await res.json()).result;
    const mapped = mapProjects(projects);
    await Promise.all(
      mapped.map(async (item) => {
        const lqip = item.lqip;
        delete item.lqip;
        if (lqip) item.tint = await computeLqipTint(lqip).catch(() => undefined);
      }),
    );
    if (mapped.length) WORKS.splice(0, WORKS.length, ...mapped);
    if (clients?.length) CLIENTS.splice(0, CLIENTS.length, ...clients.map((name: string) => ({ name, category: "" })));
    if (logos?.length) BRAND_GROUPS.splice(0, BRAND_GROUPS.length, ...groupBrandLogos(logos));
    if (about?.bio?.length) ABOUT_CONTENT.bio = about.bio;
    if (about?.languages?.length) ABOUT_CONTENT.languages = about.languages;
    if (about?.services?.length) ABOUT_CONTENT.services = about.services;
    for (const key of Object.keys(CONTACT_PATTERNS) as Array<keyof typeof CONTACT_PATTERNS>) {
      const val = contact?.[key];
      if (val && CONTACT_PATTERNS[key].test(val)) {
        CONTACT[key] = val;
      }
    }
    CONTACT.whatsapp = CONTACT.phone;
  } catch (err) {
    console.warn("cms", err);
  } finally {
    clearTimeout(timeout);
  }
}

export const TIMING_BY_PAGE_STEP = 0.2625;
export const PAGE_DELAYS = (idx: number) =>
  document.body.classList.contains("by-page") ? 0.5 + idx * TIMING_BY_PAGE_STEP : [INTRO_TIMING.gallery, INTRO_TIMING.left, INTRO_TIMING.foot][idx];

export const INTRO_TIMING = { gallery: 0.7, menu: 1.48, left: 1.9, right: 2.14, foot: 2.5 };
export const PAGE_TIMING: Record<string, number> = { left: 1.025, right: 1.325 };
export const sideDelay = (side: "left" | "right"): number =>
  (document.body.classList.contains("by-page") ? PAGE_TIMING[side] : INTRO_TIMING[side]) ?? 0;

export const REVEAL_DURATION_MS = 1100;
export const MENU_STAGGER_MS = 82.5;

export const AVATAR_LOOKS = ["glass"] as const;
export const lookIndex = (name: string): number => (AVATAR_LOOKS as readonly string[]).indexOf(name) + 1;

export const GLASS_CONFIG = {
  bend: 0.016,
  edgeBend: 0.05,
  frost: 0.0065,
  parting: 0.5,
  folds: 0.55,
  rough: 0.2,
  reflect: 0.11,
  rim: 0.68,
  tint: [0.975, 0.98, 0.995] as [number, number, number],
  deep: [0.5, 0.56, 0.74] as [number, number, number],
};

export const AVATAR_TUNE = {
  veil: 0,
  shine: 0.25,
  metal: 0,
  relief: 1,
  exposure: 1,
  contrast: 1,
  saturation: 1,
  studio: 0.54,
  ambient: 0.67,
  key: 1.5,
  keyAngle: 0,
  glassReflect: GLASS_CONFIG.reflect,
  glassRim: GLASS_CONFIG.rim,
  glassShine: 1 - GLASS_CONFIG.rough,
  glassFrost: GLASS_CONFIG.frost,
  glassBend: GLASS_CONFIG.bend,
  glassEdgeBend: GLASS_CONFIG.edgeBend,
  glassParting: GLASS_CONFIG.parting,
  glassFolds: GLASS_CONFIG.folds,
};
