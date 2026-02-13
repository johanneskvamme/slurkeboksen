import { motion } from "framer-motion";

export function DrinkAnimation() {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen-dynamic fixed left-0 top-0 z-[100] flex w-screen items-center justify-center bg-black/20 backdrop-blur-sm"
    >
      <motion.div
        className="relative"
        initial={{ rotate: -10 }}
        animate={{ rotate: 10 }}
        transition={{
          repeat: Infinity,
          repeatType: "reverse",
          duration: 0.5,
        }}
      >
        <motion.h1
          className="text-8xl font-bold text-accent drop-shadow-lg"
          style={{
            textShadow: "0 0 14px rgba(227, 6, 19, 0.55)",
          }}
        >
          DRINK!
        </motion.h1>
        <motion.div
          className="absolute -inset-4 bg-accent/25 blur-3xl"
          initial={{ scale: 0.5 }}
          animate={{ scale: 1.5 }}
          transition={{
            repeat: Infinity,
            repeatType: "reverse",
            duration: 1,
          }}
        />
      </motion.div>
    </motion.div>
  );
}
