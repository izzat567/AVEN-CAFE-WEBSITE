import { MenuItem } from '../types';

export const DESIGN_IMAGES = {
  heroStillLife:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuB_TrEbfTImOfwgCE9_NuAq_z-DuCHlnys0HsoywI8W02PAR5u0YNHfU5CCV3tpPrQtDvfmsJ8uLDxXiiIGO1OLONOTekGptThiC4oTIP-xUKMiegDOYQ-MsdsSGMKWgyMRTbYdhuAOpFfGm2RJFRqWK2Ly6nsOWNgBMAI29zExcO7uiN6B_RQmyJBZGcsQhicR1Rx6tbrQ6ZaSHypEJt7uLwljaeUJH7TB4PJfBME',
  signatureBeans:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCxOHozj66uaDhoQWW-VPmdE1JV117wyzfDJ0FJTjk9rid03gfMUSx9Gk0RoWsuP_ykWFZ4W0pnomTio2QWJbQBk8Qt5H8s6jzr1ZLDnFJ0nqd8FKAxUntsZcBSoL60UA5sN5CwxIuF-LJdACMf7IXeg8AO9lEVLFdQDNjjBmuQHSeKizoaKUvMMUkGMCiWghlJkHGw5ekDSyCnX6nRoPTgH0HuW6aLQ2eTHVNAwzs',
  coldBrewBottle:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBl6f2KYCm0I19QmKlcej9vwOfqyCbCbX9rmqiuR-lCL0yWUls1rsXmScHccQUJfV7W8P6P4rx3XfIw-8nQJDZEr6tQP5TdhuYb7UkcjkxNaGnyNL2sgDPEzGMN8Nv-1CvOtwGBv0lprF0ai8O80bGVZwiHowfIb4omcxqk7A6umioGzsGl9ZnXD0Jf3PkLOccjW_PiZgZUIF-q5XaGF4L7yfiOm-GHl6ZyHSBe_WI',
  painAuChocolat:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAzSLezzZc4R0pX5BW3ePIDcSyNDgrrvyK8oPIzHazimrc3ZE0fjV3qRzAMZUikNq16f6Oo-NcZl0sqqKMVWEywZ33On7zeVg1LvwFgR1GcDfhtIKIvzwYKCV_5lLYpsLq_zLI5Crg75h0LhixU7MaJtXWYsMpoFQ9PLkucxE24FDddgBh08lsm0zSmM7bMNFjGTRpUxjnKrW_kKaxXS6625ECYdFnPKvaUihggVAQ',
  storefront:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCad0xFff4d2yPgwNDh5JnD4yoOTIEPJLJnkGcrwjFx8UOolyR2dgEcf4x3FvdYC586c7dYir5VgEfl_SnVVVV0LhMBjCAI3zRxcgrz16tXWtaiAX2f_Tv2fd8Lb_Q0L80zPCz1LmTwpoVR3UyieS6E1t6cTNMQmpA_LCUri9EPMhNqg5602TLEq3FzuiksNgueSCNRDgurSILrGfRnXiHfLII6ah3PRky9U_O4wvU',
  takeawayCup:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuC16atn-_JIHydSmtdx9awSRWNBRVgKKvEBEpdr8g6xV8GTIuevdQ4dObkmXY92qPR3DuuS3GUK1sVXuiLau2XoY8rpHCm0LCaoEIcFBlVVU7T0cHXk-QWNKoUThhiRzJmuNeo0VqxP7LotlO2w28FaiKz4whQNloWP6MMKLHbnmk1Ciz35IXZnYKBD70VJsjDDK1DZk7_UsahAx3ifhM4VDcyIT0hzXRXz6B3WW3w',
  espressoMachine:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuB5LTn2SMdq7BUNDIZhCyC3a1efYmi1RB_QVyzZpp5Ejr7-BkrD9aMHQIgRjtQ0hGFcrw0SlKWvUYpzVOrMb0jWBQ5V4R7_7eU41PHBat41vpuP7qkUxRS4kwIr0_M6g9U_kwEJvsTlTmHFu6v4GEUrn6qSahvct4z3cHbH6BLjOzQYVPScxXMwTocoIvR5ydjxunh4LxFptdoOs_9dBxTjN344yZWr3Qkf5dxLGf0',
  toteBag:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBGwNRonBF8pbhe-uZvHcaeXYJOtUQcM5RQkqzvoZf11Z8wMcvI7tUymNPXGaMmQiDeUxoXS_XyIlvfYmAHz7G5Cm_OE1SAyGv8pS7zrV2O5YkhMTZvm3tBLEypGXNCKjn7T59f73JkJexM5EYIWfr6fqmv6ZhKJ6pgGov2RV6sperW7n0lr7eUA6KZRT8K0PJr-5pB55v4gO-1R9cQOuqEkAbx-OMjkCn-17yUPIY',
  coldBrewGlass:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuB4sP5bNeEbOeRb6y5mGWAGocc5QCX4yW2uuY1AR15C_7LzIeUspZR0U5oO43kxmZ6POHxKTRUfNDaC93POt9vwAdMQZ0OvwqXjzI8BncW8DpbEOYDTNf85ev9Y10VQg6wrvdhAkyryWCc48Tfr6mp36VYGwo9LxcAJfZSgAW50b7HjGiTRQ8A7FO_WbPgHzHDFIHD5Y9cFQi0Rtpcu-mWlDnLIY-mXCNowVniDcBs',
  pastryDisplay:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuC-SQhvmWtzfOLHsF0ntcQSvrd4YnHD3ldTtOViqfuwb_tvldXa4sDNNa7180AgGQN5ig-Ht39PgW8ANYG4jnNTP5h1nAW5yBq8nOV2gMlUqII17hW096DHQ80v3p69qdtKqZtm6pXS8OUmgy5eMaQHY--zQzRy42xqyn_DoDEx-8x3EtCuP0qVVACwvqNmPWRYWkIWHVWAlckYDQC884xane-3BoGit6Hh9TOjpIA',
  flatWhiteThumb:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBqy9Q1XsosnB04h7iTLnOwGcIGputawSjPr6luym2TCq_mRqUeEeaa-OHYD2gj4LKcLAIPD_HoPVVSLbt5e5dY3UkUu7ruP64boL5sjnrBRk-krhcQO_UtmuoWCSkF1N_4lQrenpkfUmGFjo3ZPCwpeZ7U7YOw9qZnr7ldn7yUxh93ByKmMH9y17bH_jRvsG9SytV-ztJYC82ekzdAY8mm3tYbNURwZtEkqkYAAO0',
  coldBrewThumb:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuD0dUbk6hQc_l6TI8l3BnEdDYGc9DlPYDi3DGyFqrIpj46OSRNtdtJB8Zho3YYeAS0mFizgNJkijSl3o2q3qNPCV0Tt0j-yDYIRzYojKD_OPDEvTgGPvlQWZUyWpWJ4OxOQESnSxnkZS4mHz5uyfp96GxsmY1eLaAgX4EJ3oZ6-_-2u508OPwvThrF1op3LDVeFL1X4VWF-tRnZlNA-s2XaAashpix3srBuUdLjyOY',
  croissantThumb:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAAO83Ux87Yb2EVS-T-w3-tkmeuLkBTng3YEIHJOFlGVXzIu3aarI4y7VK_ePMUIwYFafBBiQTyUpw76q7I-i62V1X4QvvMmj7SggGcndb5LLQOlFQmjFP3vv59erlTQ_-mOMDb7V8yzVxWL6vZzWddbEXvelhXbRRVtvPJZy0-ycuCzYF419nweRnRAmcOAFQcaMmhn6okOV6tEHw9oLpmlBvuwSJfRb5O4EMPZeg',
  vintageMap:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBch_osV6iumIFiTDcj8JojDdfgDfV6CRZcUHiehmtw1DkjRUKR7PuWdmjJFw7CXZad7cXYevH1wysWeglISKID-TAR0NuQqoKMpIb-DBUndNfvSy6nHnE3Q4N_1bVvVI4EKfGP9HYtSMWxyZDfVFsVW8WLrq0AazDEcSy5UQzEjhTM7SYNqhxohnK4bYoakG6kCTuH2yXKvFP9mZsCE7mHgAtIfRaBdq-ETynlbWg',
  roasteryAtmosphere:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBMJMCmGzhYiTqU7yoh5ukO1qbHwfRhzEdz4MfMHzPBNdX72vRdpSM8K0qtaJagraQheGX5OPyf7uSpHlDATm8Mag_NKOlRMoB45Q7zaVQcvxnn5pLtOOzUvfue5pYVc19wiNATbAnYaBkIsfme-3NVsoqZqYM8NEtF-7JL5XRyERkdSpqxnpWG3zOB31fXxzNvKlPCMxvX4soJ1tLZAsqYpPyb26hSBkSujdlYVwQ',
  beanRecommendation:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDyolMOHiDqCuppDsbvjOlKJGQP4451QF56IX2z91uQsdGQdDprAeCG-rcOJg9fj0SFCA2g3Dxh1vyQNDzVxpjPztyHyDcC9VidtXRfNIpdxZQbz0rqJ28EzvN9SnZliiE1KNKJxAkQGp1yEE5uSCihJ-hTR-TWub_rcEItWs4CxA2--Z18Q1fi_yU-rkdK0M2YYxXLdD8TZkrYR4sI8M2ZKDeXpvbxwZEtYzcENQY',
  logoAuthLogin:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCLxBmzgeOCd33gfBugwqGtv3pAXBZAhc1kbnUsV82ksvR1Px0qC4pXo3rsI8wOktLkP3RUweSnAyQ-07Uy98A5kD_6nzv-tjUsRSaxo4QfONvCzkpl-0_HigzUmA0rzjzwzHPfQsnRdZ2JEwr8AWqJ8o6c4hksw-FkRhOL1sYV_FNAjq7ZYQ5Cer6EtxkxFLnNfIQx21yTl8LIMbbZdAOIVcURupXMgiTtA5pzpWhff1ikjhuG_m1G',
  logoAuthRegister:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDJwSwn6yxE0HlLtDIMYzVOd-fy3XNBStp-P2_gN5H6nxYs4pUVxZjCeZCMvBMfKroMwQrSXUSW3gaA2uoMfGewEW5_jiQJqOjstEZ2X7_u-iTIIxeenuOWmBIPAfgtHBBrz-wLg9X_mT---xo3PRF6cwRt4i5TDE1c6T38pvZeIxgZpgn2LWpVCQgqWdHs_qKbJ6OHHSPe1kdCRsVNaORfNNb1ZOU3CFbeMWMki2ojH2XiT32IF4Fc',
  logoAuthForgot:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDAVzJAQ_HfveuzAMgjNMNV2_yMPETPzMEZ2x8BU_xFHvEDwVEAEd9hVgPRUgl2qKvc_kCHhiKL9oautxSdP9OKuh-Gd906csB22OGmnTjoLUgjlYpOgzbKqEr3bxFd5_FQ9-BQRdRqT9QKwmJAnJoaxPUqlF7ohga5RXL-HHnW-uQcnDcVlhiESfAHGJCB_Mk2ZZf8Y-8yNKXOaUyVbaXG6Pxbj4QHJte60WeXVDtbE5vvK5OJ2WBx',
};

// Static menu catalog (only static data allowed in the app)
export const MENU_ITEMS: MenuItem[] = [
  // HOT DRINKS
  {
    id: 'hot-cortado',
    name: 'Cortado',
    subtitle: 'Double ristretto · Silk milk',
    description: 'Double ristretto, equal warm steamed silk milk',
    price: 14.0,
    category: 'hot',
    image: DESIGN_IMAGES.flatWhiteThumb,
    imageAlt: 'Cortado espresso in warm ceramic glass',
  },
  {
    id: 'hot-long-black',
    name: 'Long Black',
    subtitle: 'Double shot · Filtered mountain water',
    description: 'Double shot over filtered hot mountain water, preserved thick crema',
    price: 11.0,
    category: 'hot',
    image: DESIGN_IMAGES.espressoMachine,
    imageAlt: 'Freshly extracted Long Black espresso',
  },
  {
    id: 'hot-flat-white',
    name: 'Flat White',
    subtitle: 'Signature Blend · Whole Milk',
    description: 'Velvety micro-foam with sweet caramelized espresso core',
    price: 13.0,
    category: 'hot',
    badge: 'Signature',
    image: DESIGN_IMAGES.flatWhiteThumb,
    imageAlt: 'Ceramic cup containing freshly poured artisanal flat white with delicate latte art rosetta',
  },
  {
    id: 'hot-cappuccino',
    name: 'Cappuccino',
    subtitle: 'Dense milk crown · Raw criollo cacao',
    description: 'Fluffy dense milk crown dusted with raw criollo cacao',
    price: 14.0,
    category: 'hot',
    image: DESIGN_IMAGES.heroStillLife,
    imageAlt: 'Artisanal cappuccino dusted with raw cacao',
  },
  {
    id: 'hot-latte',
    name: 'AVEN House Latte',
    subtitle: 'Signature milk ratio · Vanilla bean',
    description: 'Signature milk ratio, subtle natural vanilla bean infusion',
    price: 15.0,
    category: 'hot',
    image: DESIGN_IMAGES.heroStillLife,
    imageAlt: 'AVEN House Latte with intricate latte art',
  },

  // COLD DRINKS
  {
    id: 'cold-brew-reserve',
    name: 'Cold Brew Reserve',
    subtitle: '18-Hour Immersion · Chilled',
    description: 'Steeped 18 hours, served over hand-cut crystal ice',
    price: 16.0,
    category: 'cold',
    badge: '280ml Bottle',
    image: DESIGN_IMAGES.coldBrewThumb,
    imageAlt: 'Clear ribbed glass of 18-hour cold brew coffee with crystalline ice cubes',
  },
  {
    id: 'cold-iced-latte',
    name: 'Iced Latte',
    subtitle: 'Chilled whole milk · Double espresso',
    description: 'Chilled whole milk layered over intense double espresso',
    price: 15.0,
    category: 'cold',
    image: DESIGN_IMAGES.coldBrewGlass,
    imageAlt: 'Chilled iced latte with swirling cream',
  },
  {
    id: 'cold-iced-mocha',
    name: 'Iced Mocha',
    subtitle: 'Melted ganache · Deep espresso',
    description: 'Artisanal melted chocolate ganache, chilled dairy, espresso',
    price: 16.0,
    category: 'cold',
    image: DESIGN_IMAGES.coldBrewBottle,
    imageAlt: 'Iced Mocha with dark chocolate ganache',
  },
  {
    id: 'cold-iced-matcha',
    name: 'Iced Matcha Latte',
    subtitle: 'Uji ceremonial grade · Cold fresh milk',
    description: 'Uji ceremonial grade green tea whisked over cold fresh milk',
    price: 16.0,
    category: 'cold',
    image: DESIGN_IMAGES.takeawayCup,
    imageAlt: 'Uji ceremonial Iced Matcha Latte',
  },
  {
    id: 'cold-nitro-brew',
    name: 'Nitro Cold Brew',
    subtitle: 'Nitrogen-infused · Silky micro-head',
    description: 'Nitrogen-infused cascading pour with silky stout-like micro-head',
    price: 18.0,
    category: 'cold',
    badge: 'Tap Draft',
    image: DESIGN_IMAGES.coldBrewGlass,
    imageAlt: 'Nitrogen-infused cascading cold brew',
  },

  // PASTRIES
  {
    id: 'pastry-butter-croissant',
    name: 'Butter Croissant',
    subtitle: 'Normandy AOP Butter · Flaky bake',
    description: '72-hour cultured French butter lamination, flaky golden crust',
    price: 9.0,
    category: 'pastry',
    image: DESIGN_IMAGES.croissantThumb,
    imageAlt: 'Golden crisp artisanal French butter croissant resting on bakery parchment',
  },
  {
    id: 'pastry-almond-croissant',
    name: 'Almond Croissant',
    subtitle: 'Frangipane cream · Toasted almonds',
    description: 'Double-baked with frangipane cream and toasted sliced almonds',
    price: 11.0,
    category: 'pastry',
    image: DESIGN_IMAGES.pastryDisplay,
    imageAlt: 'Double-baked almond croissant with sliced almonds',
  },
  {
    id: 'pastry-pain-au-chocolat',
    name: 'Pain au Chocolat',
    subtitle: 'French Butter · Valrhona 66%',
    description: 'Hand-laminated 72-hour cultured French butter dough with twin batons of molten dark chocolate',
    price: 10.0,
    category: 'pastry',
    badge: 'Daily 7:30 AM',
    image: DESIGN_IMAGES.painAuChocolat,
    imageAlt: 'Golden flaky Pain au Chocolat fresh out of the oven',
  },
  {
    id: 'pastry-cookie',
    name: 'Chocolate Chip Cookie',
    subtitle: 'Maldon sea salt · Browned butter',
    description: 'Maldon sea salt flake, browned butter, melted chocolate chunks',
    price: 7.0,
    category: 'pastry',
    image: DESIGN_IMAGES.pastryDisplay,
    imageAlt: 'Browned butter chocolate chip cookie',
  },
  {
    id: 'pastry-cheesecake',
    name: 'Basque Burnt Cheesecake',
    subtitle: 'Caramelized exterior · Tahitian vanilla',
    description: 'Caramelized exterior with molten creamy Tahitian vanilla center',
    price: 15.0,
    category: 'pastry',
    badge: 'Chef Special',
    image: DESIGN_IMAGES.pastryDisplay,
    imageAlt: 'Basque Burnt Cheesecake slice',
  },

  // RETAIL BEANS
  {
    id: 'beans-signature-250g',
    name: 'Signature Blend (250g)',
    subtitle: 'Medium Roast · Whole Bean',
    description: 'Rich milk chocolate, warm golden caramel, and toasted macadamia nut finish. Balanced acidity.',
    price: 38.0,
    category: 'beans',
    badge: '250g Whole Bean',
    image: DESIGN_IMAGES.signatureBeans,
    imageAlt: 'Matte forest green AVEN specialty coffee bag with roasted coffee beans',
  },
];

export function getMenuItemById(id: string): MenuItem | undefined {
  return MENU_ITEMS.find((item) => item.id === id);
}
