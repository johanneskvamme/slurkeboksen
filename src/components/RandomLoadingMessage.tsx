import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const loadingMessages = [
  "Pouring it harder than your last Tinder date…",
  "Lining up shots like we line up bad ideas.",
  "Getting you wetter than a margarita rim.",
  "Packing more punch than your drunk uncle at Thanksgiving.",
  "Mixing drinks and questionable life choices…",
  "About to get you more lit than your DMs at 2am.",
  "Shaking it like a walk of shame on Sunday morning.",
  "Serving it raw—no chaser, no apologies.",
  "Making it stiff enough to need a safe word.",
  "So boozy it should come with a warning (and a Plan B).",
  "Uncorking the chaos—hold onto your panties.",
  "Stirring up drinks and daddy issues.",
  "Coming in hot like a flaming shot and a bad decision.",
  "Sloppier than your ex at bottomless brunch.",
  "Mixing drinks strong enough to question your morals.",
  "Training raccoons to bartend… please hold.",
  "Screaming into a margarita until it answers back…",
  "Sacrificing a lime to the party gods…",
  "Convincing the tequila worm to unionize.",
  "Polishing shot glasses with bad decisions.",
  "Teaching AI to twerk... for science.",
  "Rewiring the jukebox to only play Pitbull.",
  "Replacing your hangover with a haunted memory.",
  "Mixing drinks and summoning spirits—literally.",
  "Consulting the vibes oracle (she's drunk).",
  "Downloading the chaos cocktail... it bites.",
  "Distracting the bartender with interpretive dance.",
  "Using cocktail umbrellas as tiny weapons.",
  "Wrestling a mojito for control of the night.",
  "Converting your liver into storage space...",
];

const RandomLoadingMessage = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * loadingMessages.length);
      setMessageIndex(randomIndex);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={messageIndex}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
        className="text-center text-2xl font-medium italic text-primary/65 md:text-3xl"
      >
        {loadingMessages[messageIndex]}
      </motion.div>
    </AnimatePresence>
  );
};

export default RandomLoadingMessage;
