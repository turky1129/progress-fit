// ぴこ（ChatGPT側）から2026-12-20にメールで受け取った
// progressfit-muscle-map-v6.svg の部位パス。座標系は元SVGの
// viewBox 0 0 1254 1254。ベース画像は muscle-map-base.webp
// （元PNG 1254px・約950KBを752px WebP・約61KBに最適化）。
// group: chest / back / shoulders / arms / legs / abs / neck

export interface MuscleRegion {
  id: string;
  group: string;
  transform?: string;
  d: string;
}

export const MUSCLE_REGIONS: MuscleRegion[] = [
 {
  id: "front-left-sternocleidomastoid",
  group: "neck",
  transform: "translate(750 0) scale(-1 1)",
  d: "M333 135Q338 168 370 221Q341 200 332 170ZZ"
 },
 {
  id: "front-left-upper-trapezius",
  group: "back",
  transform: "translate(750 0) scale(-1 1)",
  d: "M330 171Q307 193 271 210L353 218ZZ"
 },
 {
  id: "front-left-deltoid-anterior",
  group: "shoulders",
  transform: "translate(750 0) scale(-1 1)",
  d: "M301 215C234 211 193 256 203 319Q227 295 256 306C250 264 279 235 301 215Z"
 },
 {
  id: "front-left-pectoral",
  group: "chest",
  transform: "translate(750 0) scale(-1 1)",
  d: "M371 228Q335 214 302 221C273 243 252 278 266 310C284 351 364 334 371 307ZZ"
 },
 {
  id: "front-left-biceps",
  group: "arms",
  transform: "translate(750 0) scale(-1 1)",
  d: "M254 311C213 293 203 361 202 393C202 428 231 446 244 416C256 389 275 325 254 311Z"
 },
 {
  id: "front-left-brachialis",
  group: "arms",
  transform: "translate(750 0) scale(-1 1)",
  d: "M213 326Q185 345 191 406L203 422Q191 377 213 326Z"
 },
 {
  id: "front-left-forearm-flexor",
  group: "arms",
  transform: "translate(750 0) scale(-1 1)",
  d: "M206 427Q225 446 242 432C239 508 203 528 200 592L183 595Q182 517 206 427Z"
 },
 {
  id: "front-left-forearm-brachioradialis",
  group: "arms",
  transform: "translate(750 0) scale(-1 1)",
  d: "M187 413C158 476 171 518 166 587L181 595Q180 515 203 425ZZ"
 },
 {
  id: "front-left-serratus",
  group: "chest",
  transform: "translate(750 0) scale(-1 1)",
  d: "M268 324Q286 347 336 342L319 398Q282 380 268 355ZZ"
 },
 {
  id: "front-left-oblique",
  group: "abs",
  transform: "translate(750 0) scale(-1 1)",
  d: "M268 367Q295 396 318 401Q326 460 347 512L287 478C294 428 280 398 268 367Z"
 },
 {
  id: "front-left-rectus-upper",
  group: "abs",
  transform: "translate(750 0) scale(-1 1)",
  d: "M373 338Q356 332 327 350L322 365Q342 354 373 356ZZ"
 },
 {
  id: "front-left-rectus-middle",
  group: "abs",
  transform: "translate(750 0) scale(-1 1)",
  d: "M373 361Q318 358 325 394Q341 405 373 399ZZ"
 },
 {
  id: "front-left-rectus-lower",
  group: "abs",
  transform: "translate(750 0) scale(-1 1)",
  d: "M373 406Q319 397 331 437Q349 450 373 443ZZ"
 },
 {
  id: "front-left-rectus-inferior",
  group: "abs",
  transform: "translate(750 0) scale(-1 1)",
  d: "M373 451L332 446Q339 493 373 530ZZ"
 },
 {
  id: "front-left-tensor-fasciae",
  group: "legs",
  transform: "translate(750 0) scale(-1 1)",
  d: "M284 492Q259 560 260 594L305 514ZZ"
 },
 {
  id: "front-left-adductor",
  group: "legs",
  transform: "translate(750 0) scale(-1 1)",
  d: "M370 640Q345 596 330 554Q355 673 350 744Q373 677 370 640Z"
 },
 {
  id: "front-left-vastus-lateralis",
  group: "legs",
  transform: "translate(750 0) scale(-1 1)",
  d: "M289 555C234 617 227 773 280 790Q263 663 289 555Z"
 },
 {
  id: "front-left-rectus-femoris",
  group: "legs",
  transform: "translate(750 0) scale(-1 1)",
  d: "M308 531C275 587 265 731 297 775Q334 709 330 629Q329 575 308 531Z"
 },
 {
  id: "front-left-vastus-medialis",
  group: "legs",
  transform: "translate(750 0) scale(-1 1)",
  d: "M334 635C337 739 271 774 331 814Q359 804 334 635Z"
 },
 {
  id: "front-left-tibialis-anterior",
  group: "legs",
  transform: "translate(750 0) scale(-1 1)",
  d: "M269 845C266 896 237 922 268 1020L281 1115L299 1108Q300 984 285 869ZZ"
 },
 {
  id: "front-left-peroneals",
  group: "legs",
  transform: "translate(750 0) scale(-1 1)",
  d: "M257 886C218 964 261 1008 265 1103L276 1110Q231 933 255 886Z"
 },
 {
  id: "front-left-medial-calf",
  group: "legs",
  transform: "translate(750 0) scale(-1 1)",
  d: "M322 861C303 909 347 940 304 1036Q290 930 290 914ZZ"
 },
 {
  id: "front-right-sternocleidomastoid",
  group: "neck",
  transform: "scale(1)",
  d: "M333 135Q338 168 370 221Q341 200 332 170ZZ"
 },
 {
  id: "front-right-upper-trapezius",
  group: "back",
  transform: "scale(1)",
  d: "M330 171Q307 193 271 210L353 218ZZ"
 },
 {
  id: "front-right-deltoid-anterior",
  group: "shoulders",
  transform: "scale(1)",
  d: "M301 215C234 211 193 256 203 319Q227 295 256 306C250 264 279 235 301 215Z"
 },
 {
  id: "front-right-pectoral",
  group: "chest",
  transform: "scale(1)",
  d: "M371 228Q335 214 302 221C273 243 252 278 266 310C284 351 364 334 371 307ZZ"
 },
 {
  id: "front-right-biceps",
  group: "arms",
  transform: "scale(1)",
  d: "M254 311C213 293 203 361 202 393C202 428 231 446 244 416C256 389 275 325 254 311Z"
 },
 {
  id: "front-right-brachialis",
  group: "arms",
  transform: "scale(1)",
  d: "M213 326Q185 345 191 406L203 422Q191 377 213 326Z"
 },
 {
  id: "front-right-forearm-flexor",
  group: "arms",
  transform: "scale(1)",
  d: "M206 427Q225 446 242 432C239 508 203 528 200 592L183 595Q182 517 206 427Z"
 },
 {
  id: "front-right-forearm-brachioradialis",
  group: "arms",
  transform: "scale(1)",
  d: "M187 413C158 476 171 518 166 587L181 595Q180 515 203 425ZZ"
 },
 {
  id: "front-right-serratus",
  group: "chest",
  transform: "scale(1)",
  d: "M268 324Q286 347 336 342L319 398Q282 380 268 355ZZ"
 },
 {
  id: "front-right-oblique",
  group: "abs",
  transform: "scale(1)",
  d: "M268 367Q295 396 318 401Q326 460 347 512L287 478C294 428 280 398 268 367Z"
 },
 {
  id: "front-right-rectus-upper",
  group: "abs",
  transform: "scale(1)",
  d: "M373 338Q356 332 327 350L322 365Q342 354 373 356ZZ"
 },
 {
  id: "front-right-rectus-middle",
  group: "abs",
  transform: "scale(1)",
  d: "M373 361Q318 358 325 394Q341 405 373 399ZZ"
 },
 {
  id: "front-right-rectus-lower",
  group: "abs",
  transform: "scale(1)",
  d: "M373 406Q319 397 331 437Q349 450 373 443ZZ"
 },
 {
  id: "front-right-rectus-inferior",
  group: "abs",
  transform: "scale(1)",
  d: "M373 451L332 446Q339 493 373 530ZZ"
 },
 {
  id: "front-right-tensor-fasciae",
  group: "legs",
  transform: "scale(1)",
  d: "M284 492Q259 560 260 594L305 514ZZ"
 },
 {
  id: "front-right-adductor",
  group: "legs",
  transform: "scale(1)",
  d: "M370 640Q345 596 330 554Q355 673 350 744Q373 677 370 640Z"
 },
 {
  id: "front-right-vastus-lateralis",
  group: "legs",
  transform: "scale(1)",
  d: "M289 555C234 617 227 773 280 790Q263 663 289 555Z"
 },
 {
  id: "front-right-rectus-femoris",
  group: "legs",
  transform: "scale(1)",
  d: "M308 531C275 587 265 731 297 775Q334 709 330 629Q329 575 308 531Z"
 },
 {
  id: "front-right-vastus-medialis",
  group: "legs",
  transform: "scale(1)",
  d: "M334 635C337 739 271 774 331 814Q359 804 334 635Z"
 },
 {
  id: "front-right-tibialis-anterior",
  group: "legs",
  transform: "scale(1)",
  d: "M269 845C266 896 237 922 268 1020L281 1115L299 1108Q300 984 285 869ZZ"
 },
 {
  id: "front-right-peroneals",
  group: "legs",
  transform: "scale(1)",
  d: "M257 886C218 964 261 1008 265 1103L276 1110Q231 933 255 886Z"
 },
 {
  id: "front-right-medial-calf",
  group: "legs",
  transform: "scale(1)",
  d: "M322 861C303 909 347 940 304 1036Q290 930 290 914ZZ"
 },
 {
  id: "back-right-neck-trap",
  group: "back",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M833 136Q837 172 813 188L871 222L869 158ZZ"
 },
 {
  id: "back-right-trapezius-upper",
  group: "back",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M829 181L765 219Q812 221 846 271L871 252L871 226ZZ"
 },
 {
  id: "back-right-deltoid-posterior",
  group: "shoulders",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M790 222Q702 217 699 319Q725 299 747 308Q751 253 790 222Z"
 },
 {
  id: "back-right-trapezius-middle",
  group: "back",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M871 257L847 276Q826 247 801 240Q829 288 844 334L871 382ZZ"
 },
 {
  id: "back-right-infraspinatus",
  group: "back",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M789 234C755 255 734 318 786 331Q824 339 837 317Q819 254 789 234Z"
 },
 {
  id: "back-right-teres",
  group: "back",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M757 327Q797 351 835 326Q809 369 766 364ZZ"
 },
 {
  id: "back-right-latissimus",
  group: "back",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M766 368Q809 372 841 335L858 375L829 455Q789 439 766 368Z"
 },
 {
  id: "back-right-erector-spinae",
  group: "back",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M872 391L860 377L833 459L870 485ZZ"
 },
 {
  id: "back-right-triceps-long",
  group: "arms",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M745 313C726 300 738 376 709 436Q733 448 756 376Q765 340 745 313Z"
 },
 {
  id: "back-right-triceps-lateral",
  group: "arms",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M728 312Q684 318 686 411L701 436Q725 394 728 312Z"
 },
 {
  id: "back-right-forearm-extensor",
  group: "arms",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M702 448Q726 461 738 437C732 522 697 547 698 601L678 601Q677 514 702 448Z"
 },
 {
  id: "back-right-forearm-lateral",
  group: "arms",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M684 423Q658 480 668 601L675 601Q673 530 698 446ZZ"
 },
 {
  id: "back-right-gluteus-medius",
  group: "legs",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M784 468L772 521Q821 481 871 512L868 497Q815 461 784 468Z"
 },
 {
  id: "back-right-gluteus-maximus",
  group: "legs",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M870 520C779 467 744 573 787 617Q856 658 871 603ZZ"
 },
 {
  id: "back-right-biceps-femoris",
  group: "legs",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M760 601Q718 713 774 815Q759 758 796 633ZZ"
 },
 {
  id: "back-right-semitendinosus",
  group: "legs",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M798 634Q765 743 784 811Q826 733 842 638ZZ"
 },
 {
  id: "back-right-semimembranosus",
  group: "legs",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M869 621L847 639Q826 734 801 787L836 819Q876 681 869 621Z"
 },
 {
  id: "back-right-gastrocnemius-lateral",
  group: "legs",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M759 864C718 925 723 976 750 1006Q785 987 782 882ZZ"
 },
 {
  id: "back-right-gastrocnemius-medial",
  group: "legs",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M809 864Q789 872 786 882Q775 971 804 995Q841 955 809 864Z"
 },
 {
  id: "back-right-soleus",
  group: "legs",
  transform: "translate(1750 0) scale(-1 1)",
  d: "M747 1008L765 1111L787 1111L813 997Q794 1012 782 980Q766 1009 747 1008Z"
 },
 {
  id: "back-left-neck-trap",
  group: "back",
  transform: "scale(1)",
  d: "M833 136Q837 172 813 188L871 222L869 158ZZ"
 },
 {
  id: "back-left-trapezius-upper",
  group: "back",
  transform: "scale(1)",
  d: "M829 181L765 219Q812 221 846 271L871 252L871 226ZZ"
 },
 {
  id: "back-left-deltoid-posterior",
  group: "shoulders",
  transform: "scale(1)",
  d: "M790 222Q702 217 699 319Q725 299 747 308Q751 253 790 222Z"
 },
 {
  id: "back-left-trapezius-middle",
  group: "back",
  transform: "scale(1)",
  d: "M871 257L847 276Q826 247 801 240Q829 288 844 334L871 382ZZ"
 },
 {
  id: "back-left-infraspinatus",
  group: "back",
  transform: "scale(1)",
  d: "M789 234C755 255 734 318 786 331Q824 339 837 317Q819 254 789 234Z"
 },
 {
  id: "back-left-teres",
  group: "back",
  transform: "scale(1)",
  d: "M757 327Q797 351 835 326Q809 369 766 364ZZ"
 },
 {
  id: "back-left-latissimus",
  group: "back",
  transform: "scale(1)",
  d: "M766 368Q809 372 841 335L858 375L829 455Q789 439 766 368Z"
 },
 {
  id: "back-left-erector-spinae",
  group: "back",
  transform: "scale(1)",
  d: "M872 391L860 377L833 459L870 485ZZ"
 },
 {
  id: "back-left-triceps-long",
  group: "arms",
  transform: "scale(1)",
  d: "M745 313C726 300 738 376 709 436Q733 448 756 376Q765 340 745 313Z"
 },
 {
  id: "back-left-triceps-lateral",
  group: "arms",
  transform: "scale(1)",
  d: "M728 312Q684 318 686 411L701 436Q725 394 728 312Z"
 },
 {
  id: "back-left-forearm-extensor",
  group: "arms",
  transform: "scale(1)",
  d: "M702 448Q726 461 738 437C732 522 697 547 698 601L678 601Q677 514 702 448Z"
 },
 {
  id: "back-left-forearm-lateral",
  group: "arms",
  transform: "scale(1)",
  d: "M684 423Q658 480 668 601L675 601Q673 530 698 446ZZ"
 },
 {
  id: "back-left-gluteus-medius",
  group: "legs",
  transform: "scale(1)",
  d: "M784 468L772 521Q821 481 871 512L868 497Q815 461 784 468Z"
 },
 {
  id: "back-left-gluteus-maximus",
  group: "legs",
  transform: "scale(1)",
  d: "M870 520C779 467 744 573 787 617Q856 658 871 603ZZ"
 },
 {
  id: "back-left-biceps-femoris",
  group: "legs",
  transform: "scale(1)",
  d: "M760 601Q718 713 774 815Q759 758 796 633ZZ"
 },
 {
  id: "back-left-semitendinosus",
  group: "legs",
  transform: "scale(1)",
  d: "M798 634Q765 743 784 811Q826 733 842 638ZZ"
 },
 {
  id: "back-left-semimembranosus",
  group: "legs",
  transform: "scale(1)",
  d: "M869 621L847 639Q826 734 801 787L836 819Q876 681 869 621Z"
 },
 {
  id: "back-left-gastrocnemius-lateral",
  group: "legs",
  transform: "scale(1)",
  d: "M759 864C718 925 723 976 750 1006Q785 987 782 882ZZ"
 },
 {
  id: "back-left-gastrocnemius-medial",
  group: "legs",
  transform: "scale(1)",
  d: "M809 864Q789 872 786 882Q775 971 804 995Q841 955 809 864Z"
 },
 {
  id: "back-left-soleus",
  group: "legs",
  transform: "scale(1)",
  d: "M747 1008L765 1111L787 1111L813 997Q794 1012 782 980Q766 1009 747 1008Z"
 }
];
