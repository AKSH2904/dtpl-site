'use client'

import { motion } from 'framer-motion'

export default function Hero() {
  return (
    <section className="h-screen flex items-center justify-center text-center px-6 bg-white">
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <h1 className="text-4xl md:text-6xl font-semibold leading-tight text-black">
          Engineered for Extreme Chemical Environments
        </h1>

        <p className="mt-6 text-lg text-gray-600 max-w-2xl mx-auto">
          Fluoropolymer Lined Pipes, Valves & Fittings designed for durability,
          safety, and long-term performance.
        </p>
      </motion.div>
    </section>
  )
}