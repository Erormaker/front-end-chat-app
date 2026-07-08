import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IoChatbubblesOutline, IoVideocamOutline, IoPeopleOutline, IoShieldCheckmarkOutline, IoArrowForwardOutline } from 'react-icons/io5';

const features = [
  {
    icon: IoChatbubblesOutline,
    title: 'Real-Time Chat',
    description: 'Instant messaging with typing indicators, read receipts, and rich media support.',
  },
  {
    icon: IoVideocamOutline,
    title: 'Video Feed',
    description: 'Share and discover short videos from your network. Like, comment, and follow creators.',
  },
  {
    icon: IoPeopleOutline,
    title: 'Connect & Share',
    description: 'Build your network with friend requests, groups, and seamless media sharing.',
  },
  {
    icon: IoShieldCheckmarkOutline,
    title: 'Secure & Private',
    description: 'Enterprise-grade security with JWT authentication and encrypted communications.',
  },
];

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-base-100 overflow-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
                <IoChatbubblesOutline className="text-white text-lg" />
              </div>
              <span className="text-xl font-bold text-gradient">ChatApp</span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login" className="btn btn-ghost btn-sm text-base-content/70 hover:text-base-content">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm rounded-full px-5">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4">
        {/* Background glow effects */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px]" />
        <div className="absolute top-40 right-1/4 w-72 h-72 bg-accent-blue/15 rounded-full blur-[100px]" />

        <motion.div
          className="max-w-4xl mx-auto text-center relative z-10"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Now in Beta — Join the Community
          </motion.div>

          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold leading-tight mb-6">
            <span className="text-base-content">Chat, Share &</span>
            <br />
            <span className="text-gradient">Connect Instantly</span>
          </h1>

          <p className="text-lg sm:text-xl text-base-content/60 max-w-2xl mx-auto mb-10 leading-relaxed">
            Experience seamless real-time messaging combined with a vibrant video community.
            Built for the modern era of social communication.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              to="/register"
              className="btn btn-primary btn-lg rounded-full px-8 gap-2 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow"
            >
              Start Chatting <IoArrowForwardOutline className="text-xl" />
            </Link>
            <Link
              to="/login"
              className="btn btn-ghost btn-lg rounded-full px-8 border border-base-300"
            >
              Sign In
            </Link>
          </div>
        </motion.div>

        {/* App Preview */}
        <motion.div
          className="max-w-5xl mx-auto mt-16 relative"
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <div className="rounded-2xl overflow-hidden border border-base-300/50 shadow-2xl shadow-black/30 bg-base-200">
            <div className="flex items-center gap-2 px-4 py-3 bg-base-300/50 border-b border-base-300/50">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-error/70"></div>
                <div className="w-3 h-3 rounded-full bg-warning/70"></div>
                <div className="w-3 h-3 rounded-full bg-success/70"></div>
              </div>
              <div className="flex-1 text-center text-xs text-base-content/40">ChatApp</div>
            </div>
            <div className="flex h-[400px] sm:h-[500px]">
              {/* Sidebar preview */}
              <div className="w-20 lg:w-64 bg-base-200 border-r border-base-300 p-3 hidden sm:block">
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-base-300/30">
                      <div className="w-10 h-10 rounded-full bg-primary/20 animate-pulse-soft" />
                      <div className="hidden lg:flex flex-col gap-1 flex-1">
                        <div className="h-3 w-24 bg-base-300 rounded" />
                        <div className="h-2 w-32 bg-base-300/50 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Chat preview */}
              <div className="flex-1 flex flex-col">
                <div className="flex-1 p-4 space-y-4">
                  <div className="flex justify-start">
                    <div className="chat-bubble-received px-4 py-2 max-w-[70%]">
                      <p className="text-sm text-base-content/80">Hey! Have you seen the new video feature? 🎬</p>
                      <span className="text-[10px] text-base-content/40 mt-1 block">10:30 AM</span>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <div className="chat-bubble-sent px-4 py-2 max-w-[70%]">
                      <p className="text-sm text-white/90">Yes! It's amazing! Just uploaded my first video 🚀</p>
                      <span className="text-[10px] text-white/40 mt-1 block">10:31 AM ✓✓</span>
                    </div>
                  </div>
                  <div className="flex justify-start">
                    <div className="chat-bubble-received px-4 py-2 max-w-[70%]">
                      <p className="text-sm text-base-content/80">That's so cool! Let me check it out</p>
                      <span className="text-[10px] text-base-content/40 mt-1 block">10:32 AM</span>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <div className="chat-bubble-sent px-4 py-2 max-w-[70%]">
                      <p className="text-sm text-white/90">Sure! You can also follow me for more updates 😎</p>
                      <span className="text-[10px] text-white/40 mt-1 block">10:33 AM ✓✓</span>
                    </div>
                  </div>
                </div>
                <div className="px-4 py-3 border-t border-base-300">
                  <div className="flex items-center gap-2 bg-base-300/50 rounded-full px-4 py-2">
                    <div className="h-3 w-48 bg-base-300 rounded" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-16"
            {...fadeInUp}
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Everything You Need to <span className="text-gradient">Stay Connected</span>
            </h2>
            <p className="text-base-content/60 max-w-xl mx-auto">
              Powerful features designed for seamless communication and content sharing.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: "-100px" }}
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                className="group p-6 rounded-2xl bg-base-200 border border-base-300/50 hover:border-primary/30 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="text-white text-2xl" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-base-content/60 text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            className="rounded-3xl gradient-primary p-12 sm:p-16 relative overflow-hidden"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.05%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-30" />
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Ready to Get Started?
              </h2>
              <p className="text-white/80 text-lg mb-8 max-w-lg mx-auto">
                Join thousands of users already chatting and sharing amazing content.
              </p>
              <Link
                to="/register"
                className="btn btn-lg rounded-full px-10 bg-white text-primary hover:bg-white/90 border-none shadow-lg"
              >
                Create Free Account
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-base-300">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center">
              <IoChatbubblesOutline className="text-white text-sm" />
            </div>
            <span className="font-bold text-gradient">ChatApp</span>
          </div>
          <p className="text-sm text-base-content/40">&copy; 2026 ChatApp. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
