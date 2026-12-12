import HelpOutlineRoundedIcon from "@mui/icons-material/HelpOutlineRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";

/** Johari area colours, shared by the result pages and the PDF. */
export const AREA_LOOK = {
  open: { icon: VisibilityRoundedIcon, color: "#2C7A57", bg: "#D9F0E1" },
  blind: { icon: VisibilityOffRoundedIcon, color: "#96640F", bg: "#FFEBC2" },
  hidden: { icon: LockRoundedIcon, color: "#A84848", bg: "#FBDCD8" },
  unknown: { icon: HelpOutlineRoundedIcon, color: "#6C4FA6", bg: "#E7DDF7" },
};
