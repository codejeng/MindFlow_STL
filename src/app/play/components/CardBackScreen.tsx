import type { ReactNode } from "react";
import Image from "next/image";
import { Box, IconButton, Typography } from "@mui/material";
import { motion } from "framer-motion";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import { Split } from "@/components/common/GameFrame";

interface CardBackScreenProps {
  title: string;
  image: string;
  playerName: string;
  cardName: string;
  cardColor: string;
  instruction: string;
  onBack: () => void;
  children: ReactNode;   // the button or buttons that finish the turn
}

/** Shared by every channel where the player draws a physical card: its back, what to do, how to finish. */
export default function CardBackScreen({ title, image, playerName, cardName, cardColor, instruction, onBack, children }: CardBackScreenProps) {
  return (
    <Box component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
      sx={{ textAlign: "center", py: 2, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>

      <Box sx={{ display: "flex", alignItems: "center", width: "100%" }}>
        <IconButton onClick={onBack} aria-label="ย้อนกลับ" sx={{ color: "#2C2218" }}>
          <ArrowBackRoundedIcon />
        </IconButton>
        <Typography variant="h5" component="h1" fontWeight={800} sx={{ color: "#1F2937", flex: 1, pr: 5 }}>
          {title}
        </Typography>
      </Box>

      <Box sx={{ width: "100%" }}>
        <Split left={
          <Box sx={{ display: "flex", justifyContent: "center", width: "100%", my: 1 }}>
            <Image
          src={image}
          alt={`หลังการ์ด ${cardName}`}
          width={280}
          height={390}
          style={{
            width: "100%",
            maxWidth: 280,
            height: "auto",
            borderRadius: "16px",
            boxShadow: "0 12px 40px rgba(0,0,0,0.15)"
          }}
          priority
        />
          </Box>

      } right={
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, mt: { xs: 2 } }}>
          <Typography variant="body1" sx={{ color: "#5A4A36", px: 2, lineHeight: 1.6 }}>
            คุณ <Typography component="span" fontWeight={800} color="#5A7A65">{playerName}</Typography> หยิบการ์ด <Typography component="span" fontWeight={800} color={cardColor}>{cardName}</Typography> 1 ใบ
            <br />{instruction}
          </Typography>

          {children}
        </Box>
      } />
      </Box>
    </Box>
  );
}
