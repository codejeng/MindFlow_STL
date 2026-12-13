import type { SvgIconComponent } from "@mui/icons-material";
import ExploreRoundedIcon from "@mui/icons-material/ExploreRounded";
import AutoStoriesRoundedIcon from "@mui/icons-material/AutoStoriesRounded";
import LightRoundedIcon from "@mui/icons-material/LightRounded";
import SpaRoundedIcon from "@mui/icons-material/SpaRounded";
import VpnKeyRoundedIcon from "@mui/icons-material/VpnKeyRounded";
import BrushRoundedIcon from "@mui/icons-material/BrushRounded";
import CrueltyFreeRoundedIcon from "@mui/icons-material/CrueltyFreeRounded";
import HourglassBottomRoundedIcon from "@mui/icons-material/HourglassBottomRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import WavesRoundedIcon from "@mui/icons-material/WavesRounded";
import ParkRoundedIcon from "@mui/icons-material/ParkRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import WbSunnyRoundedIcon from "@mui/icons-material/WbSunnyRounded";
import NightlightRoundedIcon from "@mui/icons-material/NightlightRounded";
import LocalFloristRoundedIcon from "@mui/icons-material/LocalFloristRounded";
import TerrainRoundedIcon from "@mui/icons-material/TerrainRounded";
import CloudRoundedIcon from "@mui/icons-material/CloudRounded";
import YardRoundedIcon from "@mui/icons-material/YardRounded";
import SailingRoundedIcon from "@mui/icons-material/SailingRounded";
import LocalLibraryRoundedIcon from "@mui/icons-material/LocalLibraryRounded";
import LocalCafeRoundedIcon from "@mui/icons-material/LocalCafeRounded";
import CottageRoundedIcon from "@mui/icons-material/CottageRounded";
import HikingRoundedIcon from "@mui/icons-material/HikingRounded";
import LocationCityRoundedIcon from "@mui/icons-material/LocationCityRounded";
import CastleRoundedIcon from "@mui/icons-material/CastleRounded";
import DirectionsRunRoundedIcon from "@mui/icons-material/DirectionsRunRounded";
import ChecklistRoundedIcon from "@mui/icons-material/ChecklistRounded";
import ForumRoundedIcon from "@mui/icons-material/ForumRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import TipsAndUpdatesRoundedIcon from "@mui/icons-material/TipsAndUpdatesRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import Diversity3RoundedIcon from "@mui/icons-material/Diversity3Rounded";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";
import FlightTakeoffRoundedIcon from "@mui/icons-material/FlightTakeoffRounded";
import SelfImprovementRoundedIcon from "@mui/icons-material/SelfImprovementRounded";
import TravelExploreRoundedIcon from "@mui/icons-material/TravelExploreRounded";
import VolunteerActivismRoundedIcon from "@mui/icons-material/VolunteerActivismRounded";
import HeadphonesRoundedIcon from "@mui/icons-material/HeadphonesRounded";
import EditNoteRoundedIcon from "@mui/icons-material/EditNoteRounded";
import DiamondRoundedIcon from "@mui/icons-material/DiamondRounded";
import DrawRoundedIcon from "@mui/icons-material/DrawRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import LocalOfferRoundedIcon from "@mui/icons-material/LocalOfferRounded";
import BlockRoundedIcon from "@mui/icons-material/BlockRounded";
import type { ApproachId, ItemId, NatureId, PlaceId, SymbolId, ValueId } from "@/data/doorProfile";

export const SYMBOL_ICONS: Record<SymbolId, SvgIconComponent> = {
  compass: ExploreRoundedIcon, book: AutoStoriesRoundedIcon, lantern: LightRoundedIcon, plant: SpaRoundedIcon, key: VpnKeyRoundedIcon,
  brush: BrushRoundedIcon, doll: CrueltyFreeRoundedIcon, hourglass: HourglassBottomRoundedIcon, other: AutoAwesomeRoundedIcon,
};

export const NATURE_ICONS: Record<NatureId, SvgIconComponent> = {
  sea: WavesRoundedIcon, tree: ParkRoundedIcon, star: StarRoundedIcon, sun: WbSunnyRoundedIcon, moon: NightlightRoundedIcon,
  flower: LocalFloristRoundedIcon, mountain: TerrainRoundedIcon, cloud: CloudRoundedIcon,
};

export const PLACE_ICONS: Record<PlaceId, SvgIconComponent> = {
  garden: YardRoundedIcon, water: SailingRoundedIcon, library: LocalLibraryRoundedIcon, cafe: LocalCafeRoundedIcon, home: CottageRoundedIcon,
  mountain: HikingRoundedIcon, city: LocationCityRoundedIcon, fantasy: CastleRoundedIcon,
};

export const APPROACH_ICONS: Record<ApproachId, SvgIconComponent> = {
  act: DirectionsRunRoundedIcon, plan: ChecklistRoundedIcon, talk: ForumRoundedIcon, observe: VisibilityRoundedIcon, invent: TipsAndUpdatesRoundedIcon,
};

export const VALUE_ICONS: Record<ValueId, SvgIconComponent> = {
  growth: TrendingUpRoundedIcon, friends: Diversity3RoundedIcon, goal: EmojiEventsRoundedIcon, freedom: FlightTakeoffRoundedIcon,
  peace: SelfImprovementRoundedIcon, experience: TravelExploreRoundedIcon, giving: VolunteerActivismRoundedIcon,
};

export const ITEM_ICONS: Record<ItemId, SvgIconComponent> = {
  phone: HeadphonesRoundedIcon, notebook: EditNoteRoundedIcon, jewelry: DiamondRoundedIcon, pen: DrawRoundedIcon, keepsake: FavoriteRoundedIcon,
  charm: ShieldRoundedIcon, none: BlockRoundedIcon, other: LocalOfferRoundedIcon,
};
