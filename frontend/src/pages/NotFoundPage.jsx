import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IoHomeOutline } from 'react-icons/io5';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-base-100 flex items-center justify-center px-4">
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-8xl font-extrabold text-gradient mb-4">404</h1>
        <h2 className="text-2xl font-bold mb-2">Page Not Found</h2>
        <p className="text-base-content/60 mb-8 max-w-md">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="btn btn-primary rounded-full px-8 gap-2">
          <IoHomeOutline className="text-lg" /> Go Home
        </Link>
      </motion.div>
    </div>
  );
};

export default NotFoundPage;
