import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const loadingMessages = [
  "Pouring next drink...",
  "Mixing the perfect cocktail...",
  "Shaking things up...",
  "Adding a splash of fun...",
  "Stirring up some excitement...",
  "Garnishing with good vibes...",
  "Chilling the glasses...",
  "Finding the perfect recipe...",
  "Adding a twist of lime...",
  "Making it extra special...",
  "Measuring the perfect pour...",
  "Adding a dash of creativity...",
  "Finding the right balance...",
  "Preparing your next favorite...",
  "Crafting something special...",
  "Adding a pinch of magic...",
  "Finding the perfect ice...",
  "Muddling fresh ingredients...",
  "Creating the perfect blend...",
  "Adding a touch of elegance...",
  "Finding the right garnish...",
  "Preparing the perfect rim...",
  "Adding a splash of color...",
  "Finding the perfect glass...",
  "Creating your next favorite...",
  "Adding a hint of mystery...",
  "Finding the right temperature...",
  "Preparing something unique...",
  "Adding a dash of personality...",
  "Adding a splash of sophistication...",
  "Finding the perfect bitters...",
  "Adding a touch of luxury...",
  "Finding the right spirits...",
  "Creating something memorable...",
  "Adding a dash of adventure...",
  "Finding the perfect mixers...",
  "Preparing the perfect presentation...",
  "Adding a splash of style...",
  "Finding the right proportions...",
  "Creating something extraordinary...",
  "Adding a hint of surprise...",
  "Preparing something refreshing...",
  "Adding a touch of class...",
  "Finding the right combination...",
  "Creating something delightful...",
  "Adding a dash of flair...",
  "Preparing the perfect serve...",
  "Adding a splash of joy...",
  "Finding the right ingredients...",
  "Creating something magical...",
  "Blander de perfekte ingrediensene...",
  "Rister cocktailen med stil...",
  "Pynter glasset med omhu...",
  "Finner den rette balansen...",
  "Tilsetter en dråpe magi...",
  "Skaper noe spennende...",
  "Polerer glassene til perfeksjon...",
  "Knuser isen forsiktig...",
  "Måler opp med presisjon...",
  "Setter stemningen...",
  "Lager noe forfriskende...",
  "Tilsetter et hint av sommer...",
  "Finner den perfekte oppskriften...",
  "Skaper cocktailmagi...",
  "Blander med kjærlighet...",
  "Tilsetter nordisk eleganse...",
  "Skaper stemning i glasset...",
  "Finner den gyldne balansen...",
  "Tilsetter et snev av luksus...",
  "Mikser med presisjon...",
  "Skaper noe unikt...",
  "Tilsetter et hint av mystikk...",
  "Finner den perfekte kombinasjonen...",
  "Lager noe minneverdig...",
  "Blander med lidenskap...",
  "Skaper cocktailkunst...",
  "Tilsetter et snev av eleganse...",
  "Finner den rette smaken...",
  "Lager noe ekstraordinært...",
  "Blander med finesse...",
];

const RandomLoadingMessage = () => {
  const [message, setMessage] = useState(loadingMessages[0]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessage((prevMessage) => {
        const currentIndex = loadingMessages.indexOf(prevMessage);
        const nextIndex = (currentIndex + 1) % loadingMessages.length;
        return loadingMessages[nextIndex];
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex min-h-[200px] items-center justify-center">
      <AnimatePresence mode="wait">
        <motion.div
          key={message}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="text-center text-2xl font-medium italic text-gray-600 md:text-3xl"
        >
          {message}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default RandomLoadingMessage;
