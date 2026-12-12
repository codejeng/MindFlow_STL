"use client";

import { Box } from "@mui/material";
import { motion } from "framer-motion";

/** Phone wobbling inside rotating arrows: the shared "pass the phone" visual. */
const PassPhoneIllustration = () => (
  <Box sx={{ position: "relative", width: 200, height: 200, mx: "auto", display: "flex", alignItems: "center", justifyContent: "center" }}>
    {/* Rotating Arrows */}
    <Box component={motion.div} animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }} sx={{ position: "absolute", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
       <svg width="300" height="300" viewBox="0 0 100 100" fill="none" stroke="#C8BAA8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
         <path d="M 10 50 A 40 40 0 0 1 50 10" />
         <polygon fill="#C8BAA8" points="50,4 58,10 50,16" />
         <path d="M 90 50 A 40 40 0 0 1 50 90" />
         <polygon fill="#C8BAA8" points="50,96 42,90 50,84" />
       </svg>
    </Box>
    
    {/* Phone */}
    <Box component={motion.div} animate={{ rotate: [-5, 5, -5] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} sx={{ width: 60, height: 100, backgroundColor: "#2C2218", borderRadius: 0.5, position: "relative", border: "4px solid #2C2218", boxShadow: "0 10px 25px rgba(0,0,0,0.15)" }}>
      <Box sx={{ width: "100%", height: "100%", backgroundColor: "#FAF5EC", borderRadius: 0.5, p: 0.5 }}>
        <Box sx={{ width: 20, height: 4, backgroundColor: "#2C2218", borderRadius: 0.5, mx: "auto", mt: 0.5, mb: 1 }} />
        <Box sx={{ width: "80%", height: 6, backgroundColor: "#D9B890", borderRadius: 0.5, mx: "auto", mb: 0.5 }} />
        <Box sx={{ width: "60%", height: 6, backgroundColor: "#D9B890", borderRadius: 0.5, mx: "auto", mb: 0.5 }} />
        <Box sx={{ width: "90%", height: 6, backgroundColor: "#D9B890", borderRadius: 0.5, mx: "auto", mb: 0.5 }} />
      </Box>
    </Box>
  </Box>
);

export default PassPhoneIllustration;
