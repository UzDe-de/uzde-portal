import { Inter_Tight } from "next/font/google";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import type { SpecialistProfileProps } from "./SpecialistProfile";
import PremiumSpatialHero from "./PremiumSpatialHero";
import PremiumEditorialOverview from "./PremiumEditorialOverview";
import editorial from "./PremiumEditorialOverview.module.css";
import PremiumBadge from "./PremiumBadge";
import SpecialistContactLinks from "./SpecialistContactLinks";
import ShareButton from "@/components/shared/ShareButton";
import BrandedText from "@/components/ui/BrandedText";
import { founderProfile } from "@/data/founder";
import { Link } from "@/i18n/navigation";
import { ArrowLeft, ArrowUpRight, Plus } from "lucide-react";
import styles from "./PremiumSpecialistProfile.module.css";

const heading = Inter_Tight({ subsets: ["latin", "latin-ext"], weight: "600", display: "swap" });
const signatureHeading = Inter_Tight({ subsets: ["latin", "latin-ext"], weight: "500", display: "swap" });
type Props = SpecialistProfileProps & {
  creativeHero?: { desktop: string; mobile?: string };
};

// Simple Icons brand outlines, embedded locally; no external requests.
const technologyPaths: Readonly<Record<string, string>> = {
  "Next.js": "M441 737 933 101C884 68 832 44 777 27C720 9 661 0 600 0C519 0 441 16 367 47C295 78 231 121 176 176C121 231 78 295 47 367C16 441 0 519 0 600C0 681 16 759 47 833C78 905 121 969 176 1024C231 1079 295 1122 367 1153C441 1184 519 1200 600 1200C681 1200 759 1184 833 1153C905 1122 969 1079 1024 1024C1079 969 1122 905 1153 833C1184 759 1200 681 1200 600C1200 512 1182 428 1145 349C1110 272 1060 206 997 150L461 840H360V360H441ZM767 840V528L847 425V840Z",
  "React": "M712 600C712 579 707 561 697 544C686 527 673 513 656 503C639 493 620 488 600 488C585 488 571 491 557 497C543 502 531 510 521 521C510 531 502 543 497 557C491 571 488 585 488 600C488 620 493 639 503 656C513 673 527 687 544 697C561 707 579 712 600 712C620 712 639 707 656 697C673 687 686 673 697 656C707 639 712 620 712 600ZM844 1134C811 1134 773 1123 731 1100C688 1077 644 1045 599 1003C554 1044 511 1076 469 1099C426 1122 388 1133 355 1133C334 1133 316 1128 300 1119C266 1100 245 1062 237 1005C228 948 233 880 251 801C174 777 113 747 68 712C23 676 0 639 0 600C0 561 23 523 68 488C113 452 175 422 252 398C234 319 229 252 238 195C247 138 268 99 302 79C317 70 336 66 357 66C390 66 428 77 471 100C513 123 556 155 601 197C646 155 689 123 732 101C774 78 812 67 845 67C866 67 885 71 901 80C935 100 956 139 964 196C972 253 967 320 949 399C1026 422 1088 452 1133 488C1178 523 1200 561 1200 600C1200 639 1177 677 1132 713C1087 748 1025 778 948 801C966 880 971 948 962 1006C953 1063 932 1101 898 1120C883 1129 865 1134 844 1134ZM844 1080C855 1080 864 1078 872 1073C889 1064 900 1042 907 1009C913 975 913 935 908 888C905 867 901 843 896 816C847 828 795 837 740 843C707 888 673 928 638 965C678 1002 716 1030 752 1050C787 1070 818 1080 844 1080ZM355 1079C381 1079 412 1069 448 1049C483 1029 521 1001 561 965C525 927 491 886 460 843C404 837 352 828 304 816C299 839 294 863 291 887C286 934 286 974 293 1008C299 1041 310 1063 327 1072C336 1076 345 1078 355 1079ZM599 926C622 903 644 877 667 848C642 849 620 850 600 850C576 850 553 849 532 848C553 875 576 901 599 926ZM600 795C635 795 672 793 710 790C731 761 750 730 769 697C787 666 804 634 820 600C804 566 787 534 770 503C750 468 730 437 710 409C673 406 636 404 601 404C566 404 529 406 490 409C469 438 450 469 431 502C413 533 396 565 380 599C395 631 412 664 431 698C450 731 470 762 489 790C526 793 563 795 600 795ZM418 782C403 759 392 740 383 724C372 706 362 687 351 666C338 698 327 730 318 763C352 771 385 777 418 782ZM781 782C817 777 851 770 882 763C873 733 862 701 849 666C837 689 826 708 817 725C808 741 796 760 781 782ZM934 749C958 741 981 733 1003 724C1046 705 1081 685 1107 663C1133 640 1146 619 1146 600C1146 581 1133 560 1107 538C1081 515 1046 495 1003 476C984 468 962 460 935 451C921 500 903 550 880 600C902 650 920 700 934 749ZM265 748C279 700 297 650 320 599C297 549 279 500 265 451C241 458 218 467 197 476C154 495 119 515 93 538C67 560 54 581 54 600C54 619 67 640 93 663C119 685 154 705 197 724C216 732 238 740 265 748ZM849 534C862 502 873 470 882 437C849 429 816 422 782 417C796 439 808 458 817 475C826 491 837 511 849 534ZM351 533C362 512 373 492 383 475C395 455 407 436 419 417C384 422 350 429 318 437C327 467 338 499 351 533ZM896 384C902 358 906 334 909 313C914 266 914 226 908 193C901 159 890 137 873 127C866 123 857 121 845 121C819 121 788 131 753 151C717 170 679 198 639 235C675 273 709 314 740 357C796 363 848 372 896 384ZM304 383 305 384C354 372 405 363 460 357C493 312 527 271 562 235C522 198 484 170 449 150C413 130 382 120 356 120C345 120 336 122 328 126C311 136 300 158 294 192C287 225 287 265 292 312C295 333 299 356 304 383ZM533 351V352C558 351 580 350 600 350C624 350 647 351 668 352C647 325 624 298 601 273C578 297 555 323 533 351Z",
  "TypeScript": "M1144 1200H56C41 1200 28 1195 17 1184C6 1173 0 1159 0 1144V56C0 41 6 28 17 17C28 6 41 0 56 0H1144C1159 0 1173 6 1184 17C1195 28 1200 41 1200 56V1144C1200 1159 1195 1173 1184 1184C1173 1195 1159 1200 1144 1200ZM924 712V713C955 713 982 711 1005 708C1028 704 1050 698 1071 690V567C1061 574 1050 581 1039 586C1027 591 1015 595 1003 598C980 605 956 608 932 608C917 608 903 607 892 604C880 601 870 597 861 592C852 587 845 580 840 573C835 566 833 557 833 548C833 539 836 530 841 522C846 514 854 507 863 500C872 493 884 486 898 480C911 473 927 466 944 459C967 449 988 438 1007 427C1026 416 1042 403 1056 390C1069 376 1080 360 1087 342C1094 324 1097 303 1097 279C1097 246 1091 219 1079 197C1066 174 1049 156 1028 142C1005 127 980 117 953 112C925 106 895 103 864 103C833 103 802 106 772 111C745 116 720 124 696 136V268C719 249 744 234 772 224C800 213 829 208 858 207C875 208 889 209 902 212C914 215 924 219 933 225C941 230 947 236 951 243C956 252 958 262 957 272C956 281 953 290 948 298C941 308 932 316 921 323C908 332 895 339 881 345C864 353 847 360 830 367C784 386 750 410 728 438C705 465 694 498 694 537C694 568 700 594 713 617C725 639 741 657 762 671C785 686 809 696 836 702C865 709 895 713 924 712ZM169 595V703H647V595H475V113H339V595Z",
  "GitHub": "M600 1185C519 1185 441 1169 366 1138C295 1107 231 1064 176 1009C121 954 78 890 47 819C16 744 0 666 0 585C0 498 18 416 53 337C88 262 136 196 198 140C260 83 331 42 410 16C424 13 435 15 442 22C448 28 451 36 451 45L450 147C419 140 391 138 365 141C344 144 324 150 307 159C294 167 282 177 271 188C264 197 258 206 253 215L248 227C237 256 222 280 205 297C196 306 189 312 182 315C165 326 158 335 159 341C159 346 164 349 173 350L186 351C211 350 234 339 254 319C265 309 273 299 278 290C301 250 333 228 372 225C398 222 425 227 453 240C455 258 460 274 467 289C474 302 482 312 491 320C439 326 395 337 360 352C316 373 282 402 258 441C231 486 217 545 217 617C217 679 238 733 279 778C272 793 268 811 267 832C264 866 270 901 284 936L294 938C303 938 313 937 324 935C339 932 356 926 375 917C398 906 423 892 449 875C496 888 546 895 599 895C652 895 702 888 749 875C775 892 800 906 823 917C842 926 859 932 874 935C885 937 895 938 904 938L913 936C927 901 933 866 931 832C930 811 926 793 919 777C960 732 981 679 981 617C981 544 967 486 940 441C916 402 882 373 838 353C803 337 759 326 707 321C719 311 728 297 735 279C744 259 748 236 748 210L747 45C747 36 750 28 756 23C763 16 774 14 788 17C868 43 939 84 1002 140C1064 196 1112 262 1147 338C1182 416 1200 498 1200 585C1200 666 1184 744 1153 819C1122 890 1079 954 1024 1009C969 1064 905 1107 834 1138C759 1169 681 1185 600 1185Z",
  "Tailwind CSS": "M600 960C440 960 340 880 300 720C360 800 430 830 510 810C531 805 551 794 571 779C583 770 601 753 624 729H625C652 702 673 682 689 669C716 648 745 631 776 620C813 607 854 600 900 600C1060 600 1160 680 1200 840C1140 760 1070 730 990 750C969 755 949 766 929 781C917 790 899 807 876 831C849 858 827 878 811 891C784 912 755 929 725 940C688 953 646 960 600 960ZM300 600C140 600 40 520 0 360C60 440 130 470 210 450C231 445 251 434 271 419C283 410 301 393 324 369H325C352 342 373 322 389 309C416 288 445 271 476 260C513 247 554 240 600 240C760 240 860 320 900 480C840 400 770 370 690 390C669 395 649 406 629 421C617 430 599 447 576 471C549 498 527 518 511 531C484 552 455 569 425 580C388 593 346 600 300 600Z",
  "Node.js": "M600 0C583 0 568 4 554 12L407 99C398 104 393 109 394 112C395 115 398 117 403 118C418 123 430 128 437 131C444 134 454 140 469 149C472 150 476 150 480 148L593 81C598 78 602 78 607 81L1046 335C1051 337 1053 341 1053 346V854C1053 859 1051 863 1046 866L607 1120C602 1123 598 1123 593 1120L154 866C149 863 147 859 147 854V346C147 341 149 337 154 335L274 265C295 255 314 251 331 254C346 256 358 262 367 273C376 284 380 296 380 310V811C380 814 381 817 384 820C386 822 389 823 392 823H448C451 823 454 822 457 820C460 817 461 814 461 811V310C461 266 450 232 427 208C404 184 372 172 331 172C315 172 302 173 291 176C275 179 254 187 229 200L114 266C100 275 89 286 81 301C72 315 68 330 68 346V854C68 871 72 886 81 901C89 915 100 926 114 934L554 1188C568 1196 583 1200 600 1200C617 1200 632 1196 646 1188L1086 934C1100 926 1111 915 1120 901C1128 886 1132 871 1132 854V346C1132 330 1128 315 1120 301C1111 286 1100 275 1086 266L646 12C632 4 617 0 600 0ZM955 500C955 531 948 556 934 574C920 592 898 606 867 616C842 625 805 632 756 638C709 645 676 650 655 655C634 660 621 665 614 672C608 678 605 687 605 698C605 715 611 729 624 739C642 752 673 759 718 759C749 760 773 758 792 753C810 748 824 739 834 728C843 716 850 700 855 679C856 676 857 674 860 672C862 670 865 669 868 669H925C928 669 931 671 934 674C937 677 938 680 937 683C933 736 913 775 878 800C842 825 789 837 718 837C655 837 606 825 571 800C536 775 518 740 518 695C518 664 526 639 542 620C556 603 578 589 609 579C634 571 669 565 713 560C758 556 793 551 817 544C838 538 852 531 860 523C865 517 868 508 868 497C868 472 858 454 837 444C816 433 782 427 736 427C698 427 669 430 648 437C627 443 612 453 602 466C594 477 588 493 585 514C584 517 583 520 581 522C578 524 575 525 572 525H516C512 525 509 524 507 521C504 518 503 515 503 512C503 467 518 430 547 403C586 368 649 350 736 350C805 350 859 363 898 389C936 415 955 452 955 500Z",
  "PostgreSQL": "M1178 464 1175 470C1168 483 1152 487 1125 481C1088 474 1058 471 1035 473C1019 474 1007 477 999 482C1032 533 1062 589 1089 648C1115 707 1136 766 1151 824C1162 865 1168 904 1171 939C1176 994 1172 1034 1157 1060C1154 1065 1152 1069 1149 1072C1117 1113 1078 1145 1031 1167C984 1188 932 1199 875 1200C843 1200 810 1197 776 1191C752 1186 733 1181 720 1176C711 1177 703 1179 694 1180C672 1184 650 1186 628 1186C569 1187 519 1173 476 1144C449 1154 421 1163 390 1170C341 1181 295 1185 253 1183C198 1180 152 1166 115 1141C46 1092 15 1007 22 885C23 862 29 824 40 771C52 711 67 653 84 598C107 523 130 463 155 419C183 369 212 339 241 329C255 324 269 324 282 328C300 333 317 346 334 365C364 402 396 439 431 476C453 464 476 458 501 457L488 441C481 433 476 428 473 425C468 420 462 417 454 414C445 411 432 408 413 404C398 401 387 398 379 394C364 386 356 376 356 364C356 358 358 352 361 347C366 338 375 331 388 324C396 321 404 318 411 316C444 307 475 306 504 312C533 318 558 331 580 350C579 289 580 237 583 193C586 144 591 111 597 95C607 70 618 51 631 37C654 12 684 0 721 0C734 0 747 2 762 5C807 14 840 30 862 52C883 74 898 107 905 151C912 194 921 262 932 355C933 359 934 361 935 362C937 363 944 363 956 360L972 359C993 358 1015 359 1039 364C1063 368 1083 373 1098 380C1120 391 1139 403 1154 416C1175 434 1183 450 1178 464ZM119 606C102 661 87 719 75 778C65 829 59 864 58 885C53 994 79 1068 136 1109C176 1138 230 1150 299 1145C344 1142 392 1132 441 1116V1115C411 1085 387 1046 370 998C358 963 350 926 345 885C343 863 342 844 342 828L343 810C346 754 345 705 340 664C336 635 338 608 347 581C355 554 369 530 388 510C392 505 396 501 401 498C368 463 336 427 306 390C287 367 268 359 251 364C232 371 211 393 189 431C164 474 141 532 119 606ZM419 352C411 354 404 357 397 361C403 364 411 366 421 368C442 372 459 376 470 380C481 384 490 389 497 395C502 400 509 407 517 418C524 427 531 434 536 440L539 446C543 450 547 452 550 452C553 452 556 451 561 449C565 447 569 444 572 440C575 435 578 430 580 425C582 416 581 408 577 402C557 374 531 356 499 349C475 344 448 345 419 352ZM524 551 521 544C512 521 507 505 504 494C487 494 471 498 456 505C440 512 426 521 414 534C398 551 387 570 380 592C373 613 372 636 375 659C381 703 382 754 379 812L378 823C384 828 394 834 408 841C425 850 441 856 457 860C478 865 495 865 510 862C532 857 546 841 552 815C561 774 565 737 565 704C565 677 562 653 555 630C551 617 544 599 535 578C530 566 526 557 524 551ZM892 323V322L889 293L881 271C881 269 881 267 880 266C880 250 878 235 875 222C870 206 867 188 866 169C863 134 852 106 833 85C813 64 784 50 745 41C722 36 703 37 688 42C676 47 666 55 658 67C654 74 649 86 644 102L640 114C635 127 632 145 631 167C631 181 631 206 632 242C633 261 632 282 630 304C627 334 623 357 616 374C616 374 617 418 617 418C617 420 617 422 616 424C615 427 615 431 614 434C611 445 606 454 599 463C592 472 584 478 575 481C561 487 549 489 539 486C541 495 546 510 554 532L557 539C559 544 562 553 567 564C578 586 585 605 589 620C596 645 600 672 600 701C601 737 596 778 586 823C580 850 568 871 549 884C530 897 505 901 475 898C447 895 418 887 389 872L379 866C382 905 389 941 400 975C415 1023 437 1062 466 1091C471 1096 476 1100 481 1104C484 1105 486 1106 489 1108C526 1137 573 1150 629 1149C649 1149 668 1148 687 1145C732 1137 773 1121 810 1097C839 1078 866 1054 889 1026C908 1005 924 981 937 956C947 937 955 920 961 903C894 910 850 897 827 864C806 833 805 787 826 725C838 691 860 646 891 590C900 575 904 566 905 563C913 543 926 522 944 500L954 487C939 483 927 476 919 467C906 452 900 431 901 402L897 361C895 354 893 342 892 323ZM936 404C935 422 938 435 944 443C948 448 955 451 966 454L973 456L980 451C1009 432 1059 430 1130 444C1117 433 1101 423 1082 414C1072 409 1059 405 1043 402C1027 399 1011 397 995 396C979 395 965 396 954 398C945 399 939 401 936 404ZM965 867C964 855 963 838 960 817C956 793 954 774 953 759C952 744 954 721 958 692C961 662 963 640 963 625C962 600 957 577 947 557C944 563 941 569 938 576C936 580 931 590 922 607C895 656 875 696 863 726C842 782 840 821 856 844C865 857 880 865 902 868C919 871 940 870 965 867ZM976 517C975 518 973 520 972 522L970 524C986 551 995 580 998 613C999 632 998 660 993 696C990 724 988 745 989 758C989 771 991 789 995 812C999 840 1001 862 1000 879C1001 882 1001 886 1001 889C1000 904 992 926 978 955C961 990 939 1022 914 1051C875 1096 831 1130 780 1153C814 1160 848 1164 881 1163C984 1160 1065 1122 1122 1049L1126 1044C1138 1021 1140 981 1133 924C1126 866 1109 802 1083 733C1055 656 1019 584 976 517ZM535 822C534 817 531 813 525 808C518 803 511 801 504 801H500C490 803 482 808 475 817C471 822 469 827 470 831C470 834 471 837 474 839C481 844 491 845 505 843C514 842 521 839 527 836C533 832 536 827 535 822ZM932 843C933 838 930 833 924 827C918 821 911 817 904 816H900C893 816 887 818 882 823C876 827 873 831 872 835C871 839 874 843 880 846C885 849 892 851 900 852C908 853 915 853 922 852C928 850 931 847 932 843Z",
  "Git": "M1177 654 653 1177C638 1192 620 1200 599 1200C578 1200 559 1192 544 1177L435 1069L573 931C590 936 607 937 624 933C641 929 655 921 668 909C681 896 689 881 693 864C696 847 695 830 690 814L823 681C839 686 856 687 873 684C890 680 905 672 918 659C936 641 945 619 945 594C945 569 936 547 918 529C900 511 878 502 853 502C828 502 806 511 788 529C775 542 766 558 763 576C759 594 760 611 767 628L643 752V426C652 421 660 416 667 409C685 391 694 369 694 344C694 318 685 296 667 279C649 261 627 252 602 252C577 252 555 261 537 279C519 297 510 319 510 344C510 369 519 391 537 409C546 418 556 424 567 429V758C556 763 546 770 537 778C524 791 515 807 512 826C509 844 510 862 517 879L382 1015L23 656C8 641 0 622 0 601C0 580 8 562 23 547L547 23C562 8 580 0 601 0C622 0 641 8 656 23L1177 544C1192 559 1200 578 1200 599C1200 620 1192 639 1177 654Z"
};

function Section({ number, title, children }: { number: string; title: string; children: ReactNode }) {
  return <section className={styles.section}><div><span className={styles.eyebrow}>{number}</span><h2 className={heading.className}>{title}</h2></div><div className={styles.body}>{children}</div></section>;
}
function Lines({ items }: { items: ReadonlyArray<string> }) {
  return <ul className={styles.lines}>{items.map((item, index) => <li key={index}><BrandedText text={item} /></li>)}</ul>;
}
export default async function PremiumSpecialistProfile({ specialist, locale, labels, creativeHero }: Props) {
  const t = await getTranslations("FounderPage");
  const professionalCopy =
    locale === "uz"
      ? {
          storyParagraph:
            "Germaniyada Software Engineer sifatida işlayman. Şu bilan birga Wirtschaftsinformatik (biznes informatikasi) yönalişida magistraturada öqiyapman.",
          workDescription:
            "Biznesingizni raqamlaştiriş, IT infratuzilmangizni rivojlantiriş va texnologik muammolaringizga samarali yeçim topişda yordam beraman.",
        }
      : {
          storyParagraph:
            "Ich arbeite in Deutschland als Software Engineer und studiere parallel Wirtschaftsinformatik im Master.",
          workDescription:
            "Ich unterstütze Unternehmen dabei, ihre Prozesse zu digitalisieren, ihre IT-Infrastruktur weiterzuentwickeln und passende Lösungen für technische Herausforderungen zu finden.",
        };

  const engineeringCopy =
    locale === "uz"
      ? {
          title: "Muhandislik kompetensiyalari",
          description:
            "Dasturiy ta’minot, serverlar, tarmoq xavfsizligi va avtomatlaştiriş böyiça amaliy tajriba.",
          competencies: [
            {
              title: "Software & Product Engineering",
              accent: "emerald" as const,
              items: [
                "Next.js, React, TypeScript, Node.js va PostgreSQL asosidagi amalda foydalanişga tayyor veb-ilovalar",
                "Qöllab-quvvatlaşga qulay arxitektura, qat’iy tiplaş va Git/GitHub iş jarayoni",
                "Foydalanuvçi ehtiyoji, foydalaniş imkoniyati, SEO va unumdorlikni birgalikda hisobga oliş",
              ],
            },
            {
              title: "Microsoft & Server",
              accent: "sky" as const,
              items: [
                "Microsoft 365, Exchange Online va Teams",
                "Windows Server 2019 / 2022 / 2025",
                "Active Directory, GPO, DNS, DHCP va WSUS",
              ],
            },
            {
              title: "Network & Security",
              accent: "violet" as const,
              items: [
                "Fortinet FortiGate: qoidalar, VPN, NAT va siyosatlar",
                "UniFi kommutatorlari, kiriş nuqtalari va VLANlar",
                "Trellix XDR va oxirgi qurilmalar xavfsizligi",
              ],
            },
            {
              title: "Virtualization, Automation & Support",
              accent: "amber" as const,
              items: [
                "VMware, Hyper-V va Synology NAS",
                "Active Backup for Business, Hyper Backup va saqlaş tizimini boşqariş",
                "PowerShell avtomatlaştiriş, nosozliklarni aniqlaş, hujjatlaştiriş va masofaviy yordam",
              ],
            },
          ],
          approachTitle: "Işlaş usuli",
          approachItems: [
            "Strukturali",
            "Yeçimga yönaltirilgan",
            "Hujjatlaştirişga e’tiborli",
            "Masofadan işlaşga mos",
          ],
        }
      : {
          title: "Engineering-Kompetenzen",
          description:
            "Praktische Erfahrung in Softwareentwicklung, Serverbetrieb, Netzwerksicherheit und Automatisierung.",
          competencies: [
            {
              title: "Software & Product Engineering",
              accent: "emerald" as const,
              items: [
                "Produktionsreife Webanwendungen mit Next.js, React, TypeScript, Node.js und PostgreSQL",
                "Wartbare Architektur, strikte Typisierung und professionelle Git/GitHub-Workflows",
                "Gemeinsame Betrachtung von Nutzerbedürfnissen, Accessibility, SEO und Performance",
              ],
            },
            {
              title: "Microsoft & Server",
              accent: "sky" as const,
              items: [
                "Microsoft 365, Exchange Online und Teams",
                "Windows Server 2019 / 2022 / 2025",
                "Active Directory, GPO, DNS, DHCP und WSUS",
              ],
            },
            {
              title: "Netzwerk & Security",
              accent: "violet" as const,
              items: [
                "Fortinet FortiGate: Regeln, VPN, NAT und Policies",
                "UniFi Switches, Access Points und VLANs",
                "Trellix XDR und Endpoint Security",
              ],
            },
            {
              title: "Virtualisierung, Automation & Support",
              accent: "amber" as const,
              items: [
                "VMware, Hyper-V und Synology NAS",
                "Active Backup for Business, Hyper Backup und Speicherverwaltung",
                "PowerShell-Automatisierung, Troubleshooting, Dokumentation und Remote-Support",
              ],
            },
          ],
          approachTitle: "Arbeitsweise",
          approachItems: [
            "Strukturiert",
            "Lösungsorientiert",
            "Dokumentationsstark",
            "Remote-fähig",
          ],
        };

  const storyParagraphs = [
    t("story.paragraphs.0"),
    professionalCopy.storyParagraph,
    t("story.paragraphs.1"),
  ];



  const workItems = [
    {
      title: t("work.items.platform.title"),
      description: t(
        "work.items.platform.description",
      ),
    },
    {
      title: t("work.items.academic.title"),
      description: t(
        "work.items.academic.description",
      ),
    },
  ];

  const location = [...new Set([specialist.location?.city, specialist.location?.bundesland].filter(Boolean))].join(", ");
  const isFounder = specialist.slug === founderProfile.specialistSlug;
  const contact = { ...specialist.contact, email: specialist.contact.email || (isFounder ? founderProfile.email : undefined) };
  const contactHref = contact.email ? `mailto:${contact.email}` : contact.phone || contact.mobile ? `tel:${contact.phone || contact.mobile}` : undefined;
  return <main className={styles.page}>
    <div className={styles.shell}>
      <div className={styles.top}><Link href="/specialists" className={styles.back}><ArrowLeft size={16} aria-hidden="true" />{labels.backToDirectory}</Link><div className={styles.mobileShare}><ShareButton title={specialist.name} locale={locale} variant="specialist" iconOnly /></div></div>
      <section className={`${styles.signature} ${isFounder && !creativeHero?.desktop && specialist.avatarUrl ? styles.spatialSignature : ""}`} aria-labelledby="signature-name">
        <div className={styles.signatureTop}>
          {specialist.status.premium && <div className={styles.signaturePremium}><PremiumBadge size="profile" placement="bottom" /><span>UZDE. PREMIUM</span></div>}
          {specialist.code && <span className={styles.signatureCode}>{specialist.code}</span>}
        </div>
        <h1 id="signature-name" className={signatureHeading.className}>{specialist.name}</h1>
        <div className={styles.signatureProfession}>
          <span>{isFounder ? (locale === "de" ? "IT-Ingenieur und Gründer von UzDe." : "IT muhandisi va UzDe. asosçisi") : specialist.profession}</span>
          <span>{location || (isFounder ? (locale === "de" ? "Deutschland" : "Germaniya") : "")}</span>
        </div>
        <div className={styles.signatureComposition}>
          {isFounder && !creativeHero?.desktop && specialist.avatarUrl ? <PremiumSpatialHero portrait={specialist.avatarUrl} name={specialist.name} locale={locale} /> : (creativeHero?.desktop || specialist.avatarUrl) && <figure className={styles.signaturePortrait}>
            <picture className={creativeHero?.desktop ? styles.panorama : styles.portraitFallback}>
              {creativeHero?.desktop && (creativeHero.mobile || specialist.avatarUrl) && <source media="(max-width: 767px)" srcSet={creativeHero.mobile || specialist.avatarUrl} />}
              {/* Existing avatar URLs may be external; preserve their current loading behavior. */}
              <img src={creativeHero?.desktop || specialist.avatarUrl} alt={specialist.name} fetchPriority="high" />
            </picture>
            {specialist.avatarCredit && <figcaption>{labels.imageCredit}: {specialist.avatarSourceUrl ? <a href={specialist.avatarSourceUrl} rel="noopener noreferrer" target="_blank">{specialist.avatarCredit}</a> : specialist.avatarCredit}</figcaption>}
          </figure>}
          {isFounder && !creativeHero?.desktop && specialist.avatarUrl && specialist.avatarCredit && <p className={styles.spatialCredit}>{labels.imageCredit}: {specialist.avatarSourceUrl ? <a href={specialist.avatarSourceUrl} rel="noopener noreferrer" target="_blank">{specialist.avatarCredit}</a> : specialist.avatarCredit}</p>}
        </div>
        <div className={styles.signatureActions}>
          <div className={styles.signatureMetadata}>
            {specialist.status.verified && <span className={styles.signatureVerified}><svg aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24"><path d="m9.4 3.8 2.6-1.3 2.6 1.3 2.9.4.5 2.9 1.3 2.6-1.3 2.6-.5 2.9-2.9.4-2.6 1.3-2.6-1.3-2.9-.4-.5-2.9-1.3-2.6L6 7.1l.5-2.9 2.9-.4Z" strokeLinejoin="round"/><path d="m9.2 9.8 1.8 1.8 3.9-4" strokeLinecap="round" strokeLinejoin="round"/></svg>{labels.verified}</span>}
            {specialist.status.sponsored && <span>{labels.sponsored}</span>}
            {specialist.languages.length > 0 && <span aria-label={specialist.languages.map(l => labels.languagesMap[l] ?? l).join(", ")}>{specialist.languages.map(l => l.toUpperCase()).join(" / ")}</span>}
          </div>
          <div className={styles.signatureSocials}><SpecialistContactLinks contact={contact} labels={labels} isFounder={isFounder} /></div>
          {contactHref && <a className={styles.signatureContact} href={contactHref}>{labels.contact}<ArrowUpRight size={18} aria-hidden="true" /></a>}
        </div>
        <p className={styles.signatureIntro}>{isFounder ? professionalCopy.workDescription : specialist.shortDescription}</p>
      </section>
      {isFounder ? <PremiumEditorialOverview /> : (
      <div className={styles.overview}>
      <Section number="01" title={t("story.title")}>
        <p><BrandedText text={storyParagraphs[1]} /></p>
        <p><BrandedText text={storyParagraphs[0]} /></p><p><BrandedText text={storyParagraphs[2]} /></p>
        {specialist.profile?.map((p,i) => <p key={i}><BrandedText text={p} /></p>)}
        {!!specialist.education?.length && <><h3>{labels.education}</h3><Lines items={specialist.education} /></>}
        {!!specialist.memberships?.length && <><h3>{labels.memberships}</h3><Lines items={specialist.memberships} /></>}
        {!!specialist.achievements?.length && <><h3>{labels.achievements}</h3><ul className={styles.lines}>{specialist.achievements.map((a,i) => <li key={i}>{a.year} · {a.title} {a.award} {a.sourceUrl && <a href={a.sourceUrl} target="_blank" rel="noopener noreferrer">{labels.source}</a>}</li>)}</ul></>}
      </Section>
      <Section number="02" title={t("work.title")}>
        {workItems.map(item => <div key={item.title} className={styles.work}><h3>{item.title}</h3><p>{item.description}</p></div>)}
        {!!specialist.services.length && <div><h3>{labels.services}</h3><Lines items={specialist.services} /></div>}
        {!!specialist.categories.length && <p>{labels.categories}: {specialist.categories.map(c => labels.categoriesMap[c]).join(" · ")}</p>}
        {specialist.pricingNote && <p>{labels.pricing}: {specialist.pricingNote}</p>}
      </Section>
      </div>
      )}

      {isFounder ? (
        <div className={editorial.canvas}><div className={editorial.phaseTwo}>
      <section className={editorial.fullSection} aria-labelledby="editorial-engineering"><div className={editorial.split}><header className={editorial.header}><p className={editorial.label}>03</p><h2 id="editorial-engineering">{engineeringCopy.title}</h2><p className={editorial.sectionDescription}>{engineeringCopy.description}</p></header><div className={editorial.engineeringBody}>

        <div className={editorial.accordion}>{engineeringCopy.competencies.map((c,i) => <details key={c.title} className={editorial.accordionRow}><summary><span className={editorial.index}>{String(i+1).padStart(2,"0")}</span><strong>{c.title}</strong><Plus size={18} aria-hidden="true" /></summary><Lines items={c.items} /></details>)}</div>
        <div className={editorial.approach}><h3>{engineeringCopy.approachTitle}</h3><ul>{engineeringCopy.approachItems.map(item => <li key={item}>{item}</li>)}</ul></div>
      </div></div></section>
      <section className={editorial.fullSection} aria-labelledby="editorial-technologies"><header className={editorial.header}><p className={editorial.label}>04</p><h2 id="editorial-technologies">{t("technologies.title")}</h2></header><ul className={editorial.technologyGrid}>{founderProfile.technologies.map(tech => <li key={tech}>{technologyPaths[tech] && <svg viewBox="0 0 1200 1200" aria-hidden="true" focusable="false"><path fill="currentColor" transform="translate(0 1200) scale(1 -1)" d={technologyPaths[tech]} /></svg>}<span>{tech}</span></li>)}</ul></section>
      <section className={editorial.projectShowcase} aria-labelledby="premium-project-title">
        <div className={editorial.projectTop}><span className={editorial.label}>05 / {locale === "de" ? "AUSGEWÄHLTES PROJEKT" : "ASOSIY LOYIHA"}</span><span className={editorial.label}>FOUNDER &amp; DEVELOPER</span></div>
        <div className={editorial.projectMain}><h2 id="premium-project-title" className={heading.className}>UzDe.</h2><div><h3 className={heading.className}>{locale === "de" ? "Eine Gemeinschaft. Viele Möglichkeiten." : "Bir hamjamiyat. Köplab imkoniyatlar."}</h3><p>{locale === "de" ? "Eine unabhängige digitale Plattform für Menschen aus Usbekistan in Deutschland." : "Germaniyadagi özbekistonliklar uçun mustaqil raqamli platforma."}</p><p className={editorial.projectTags}>Digital Platform · Community · Technology</p></div></div>
        <div className={editorial.projectBottom}><span>DESIGN &amp; DEVELOPMENT</span><a href="https://uzde.de">UzDe.de <span aria-hidden="true">↗</span></a></div>
      </section>
        </div></div>
      ) : (<>
      <Section number="03" title={engineeringCopy.title}>
        <p>{engineeringCopy.description}</p>
        <div className={styles.competencies}>{engineeringCopy.competencies.map((c,i) => <details key={c.title} className={styles.competency}><summary><span className={styles.eyebrow}>0{i+1}</span><strong>{c.title}</strong><Plus size={18} aria-hidden="true" /></summary><Lines items={c.items} /></details>)}</div>
        <h3>{engineeringCopy.approachTitle}</h3><p>{engineeringCopy.approachItems.join(" · ")}</p>
      </Section>
      <Section number="04" title={t("technologies.title")}><ul className={styles.tech}>{founderProfile.technologies.map(tech => <li key={tech}>{technologyPaths[tech] && <svg viewBox="0 0 1200 1200" aria-hidden="true" focusable="false"><path fill="currentColor" transform="translate(0 1200) scale(1 -1)" d={technologyPaths[tech]} /></svg>}<span>{tech}</span></li>)}</ul></Section>
      <section className={styles.project} aria-labelledby="premium-project-title">
        <div className={styles.projectTop}><span className={styles.eyebrow}>05 / {locale === "de" ? "AUSGEWÄHLTES PROJEKT" : "ASOSIY LOYIHA"}</span><span className={styles.eyebrow}>FOUNDER &amp; DEVELOPER</span></div>
        <div className={styles.projectMain}><h2 id="premium-project-title" className={heading.className}>UzDe.</h2><div><h3 className={heading.className}>{locale === "de" ? "Eine Gemeinschaft. Viele Möglichkeiten." : "Bir hamjamiyat. Köplab imkoniyatlar."}</h3><p>{locale === "de" ? "Eine unabhängige digitale Plattform für Menschen aus Usbekistan in Deutschland." : "Germaniyadagi özbekistonliklar uçun mustaqil raqamli platforma."}</p><p className={styles.projectTags}>Digital Platform · Community · Technology</p></div></div>
        <div className={styles.projectBottom}><span>DESIGN &amp; DEVELOPMENT</span><span>UZDE.DE</span></div>
      </section>
      </>)}
      <p className={styles.profileCode}>{labels.code}: {specialist.code}</p>
    </div>
  </main>;
}
