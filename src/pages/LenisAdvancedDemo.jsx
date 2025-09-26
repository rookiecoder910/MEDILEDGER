import React from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, 
  Heart, 
  Users, 
  Shield, 
  Zap,
  Sparkles,
  Layers,
  RotateCcw
} from 'lucide-react';
import { 
  ScrollProgressBar, 
  ParallaxElement, 
  VelocityBasedNavigation,
  ScrollBasedCounter
} from '../components/AdvancedLenisFeatures';
import { 
  ScrollControlledTimeline, 
  ScrollControlledCounter,
  ScrollBasedRotation
} from '../components/ScrollAnimations';

const LenisAdvancedDemo = () => {
  const timelineEvents = [
    {
      title: "Project Initialization",
      description: "MEDILEDGER project started with blockchain integration for secure medical records.",
      date: "January 2024"
    },
    {
      title: "Smart Contracts Deployment",
      description: "Deployed secure smart contracts for patient data management and access control.",
      date: "March 2024"
    },
    {
      title: "Hospital Integration",
      description: "Successfully integrated 50+ hospitals into the MEDILEDGER network.",
      date: "June 2024"
    },
    {
      title: "Patient Portal Launch",
      description: "Launched patient-facing portal with enhanced security and user experience.",
      date: "September 2024"
    }
  ];

  return (
    <main className="relative bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white">
      {/* Scroll Progress Bar */}
      <ScrollProgressBar />

      {/* Velocity-Based Navigation */}
      <VelocityBasedNavigation>
        <nav className="fixed top-0 left-0 right-0 z-40 bg-black/20 backdrop-blur-lg border-b border-white/10 p-4">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-red-500 to-red-600 bg-clip-text text-transparent">
              Advanced Lenis Demo
            </h1>
            <div className="flex space-x-6">
              <a href="#parallax" className="hover:text-red-400 transition">Parallax</a>
              <a href="#counters" className="hover:text-red-400 transition">Counters</a>
              <a href="#timeline" className="hover:text-red-400 transition">Timeline</a>
              <a href="#rotation" className="hover:text-red-400 transition">Rotation</a>
            </div>
          </div>
        </nav>
      </VelocityBasedNavigation>

      {/* Hero Section with Parallax */}
      <section className="min-h-screen flex items-center justify-center relative overflow-hidden pt-20">
        <ParallaxElement speed={0.3} className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 to-blue-500/20" />
        </ParallaxElement>
        
        <ParallaxElement speed={0.5}>
          <div className="text-center z-10 relative">
            <motion.h1 
              className="text-6xl md:text-8xl font-bold mb-6 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
            >
              Advanced Lenis
            </motion.h1>
            <motion.p 
              className="text-xl md:text-2xl text-gray-300 max-w-2xl mx-auto"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
            >
              Experience buttery smooth scrolling with advanced animations and interactions
            </motion.p>
          </div>
        </ParallaxElement>

        {/* Floating Elements */}
        <ParallaxElement speed={0.8} className="absolute top-20 left-10">
          <div className="w-20 h-20 bg-red-500/20 rounded-full blur-xl animate-pulse" />
        </ParallaxElement>
        <ParallaxElement speed={0.4} className="absolute bottom-20 right-10">
          <div className="w-32 h-32 bg-blue-500/20 rounded-full blur-2xl animate-pulse" />
        </ParallaxElement>
      </section>

      {/* Animated Counters Section */}
      <section id="counters" className="py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-16 bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">
            Scroll-Triggered Counters
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { icon: Users, value: 10000, label: "Patients Served", suffix: "+" },
              { icon: Shield, value: 5000, label: "Secure Records", suffix: "" },
              { icon: Activity, value: 99, label: "Uptime", suffix: "%" },
              { icon: Heart, value: 24, label: "Hours Support", suffix: "/7" }
            ].map((stat, index) => (
              <motion.div
                key={index}
                className="glassmorphism rounded-2xl p-8 text-center"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <stat.icon className="w-12 h-12 text-red-400 mx-auto mb-4" />
                <div className="text-4xl font-bold text-white mb-2">
                  <ScrollControlledCounter 
                    from={0}
                    to={stat.value}
                    duration={2000}
                    suffix={stat.suffix}
                  />
                </div>
                <p className="text-gray-400">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section id="timeline" className="py-20 px-4 bg-gradient-to-b from-transparent to-slate-900/50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">
            Our Journey
          </h2>
          <ScrollControlledTimeline events={timelineEvents} />
        </div>
      </section>

      {/* Rotation Effects Section */}
      <section id="rotation" className="py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-16 bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">
            Scroll-Based Rotation
          </h2>
          
          <div className="flex justify-center items-center space-x-20">
            <ScrollBasedRotation speed={1} className="transition-transform duration-100">
              <div className="w-32 h-32 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center">
                <Zap className="w-16 h-16 text-white" />
              </div>
            </ScrollBasedRotation>

            <ScrollBasedRotation speed={-0.5} className="transition-transform duration-100">
              <div className="w-40 h-40 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <Sparkles className="w-20 h-20 text-white" />
              </div>
            </ScrollBasedRotation>

            <ScrollBasedRotation speed={2} className="transition-transform duration-100">
              <div className="w-28 h-28 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <RotateCcw className="w-14 h-14 text-white" />
              </div>
            </ScrollBasedRotation>
          </div>

          <p className="text-gray-300 mt-12 max-w-2xl mx-auto">
            Elements rotate based on scroll velocity and position, creating dynamic interactions
            that respond to user behavior.
          </p>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-t from-slate-950 to-transparent">
        <div className="max-w-4xl mx-auto text-center">
          <ParallaxElement speed={0.2}>
            <h2 className="text-5xl font-bold mb-8 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              Ready to Implement?
            </h2>
            <p className="text-xl text-gray-300 mb-12">
              These are just a few examples of what Lenis can do. The possibilities are endless!
            </p>
            
            <motion.button
              className="px-12 py-4 bg-gradient-to-r from-red-500 to-red-600 rounded-full text-white font-semibold text-lg hover:shadow-2xl hover:shadow-red-500/25 transition-all duration-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Get Started
            </motion.button>
          </ParallaxElement>
        </div>
      </section>
    </main>
  );
};

export default LenisAdvancedDemo;