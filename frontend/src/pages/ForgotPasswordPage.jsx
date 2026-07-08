import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { IoMailOutline, IoArrowBackOutline, IoChatbubblesOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';
import api from '../api/axios';

const ForgotPasswordPage = () => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    try {
      await api.post('/auth/forgot-password', data);
      toast.success('Password reset link sent to your email!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send reset link');
    }
  };

  return (
    <div className="min-h-screen bg-base-100 flex items-center justify-center px-4">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-2 mb-8 justify-center">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
            <IoChatbubblesOutline className="text-white text-xl" />
          </div>
          <span className="text-2xl font-bold text-gradient">ChatApp</span>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Forgot Password?</h1>
          <p className="text-base-content/60">Enter your email and we'll send you a reset link</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="form-control">
            <label className="label"><span className="label-text font-medium">Email Address</span></label>
            <div className="relative">
              <IoMailOutline className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40 text-lg" />
              <input
                type="email"
                placeholder="you@example.com"
                className={`input input-bordered w-full pl-10 ${errors.email ? 'input-error' : ''}`}
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' },
                })}
              />
            </div>
            {errors.email && <span className="text-error text-xs mt-1">{errors.email.message}</span>}
          </div>

          <button type="submit" className="btn btn-primary w-full rounded-xl" disabled={isSubmitting}>
            {isSubmitting ? <span className="loading loading-spinner loading-sm"></span> : 'Send Reset Link'}
          </button>
        </form>

        <Link to="/login" className="flex items-center justify-center gap-2 mt-6 text-base-content/60 hover:text-primary transition-colors">
          <IoArrowBackOutline /> Back to Sign In
        </Link>
      </motion.div>
    </div>
  );
};

export default ForgotPasswordPage;
