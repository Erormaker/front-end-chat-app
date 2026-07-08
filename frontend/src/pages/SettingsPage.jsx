import { motion } from 'framer-motion';
import { IoMoonOutline, IoSunnyOutline, IoLockClosedOutline, IoNotificationsOutline, IoColorPaletteOutline, IoTrashOutline, IoChevronForwardOutline } from 'react-icons/io5';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const SettingsPage = () => {
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAuth();

  const sections = [
    {
      title: 'Appearance',
      items: [
        {
          icon: theme === 'dark' ? IoMoonOutline : IoSunnyOutline,
          label: 'Theme',
          description: `Currently using ${theme} mode`,
          action: toggleTheme,
          toggle: true,
          toggleValue: theme === 'dark',
        },
      ],
    },
    {
      title: 'Privacy & Security',
      items: [
        { icon: IoLockClosedOutline, label: 'Change Password', description: 'Update your password' },
        { icon: IoNotificationsOutline, label: 'Notifications', description: 'Manage notification preferences' },
      ],
    },
    {
      title: 'Danger Zone',
      items: [
        { icon: IoTrashOutline, label: 'Delete Account', description: 'Permanently delete your account', danger: true },
      ],
    },
  ];

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      {sections.map((section, i) => (
        <motion.div
          key={section.title}
          className="bg-base-200 rounded-xl border border-base-300/50 overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
        >
          <h2 className="text-sm font-semibold text-base-content/50 px-4 pt-4 pb-2">{section.title}</h2>
          {section.items.map((item, j) => (
            <button
              key={item.label}
              onClick={item.action}
              className={`w-full flex items-center gap-4 px-4 py-3.5 hover:bg-base-300/30 transition-colors ${
                j < section.items.length - 1 ? 'border-b border-base-300/50' : ''
              }`}
            >
              <div className={`p-2 rounded-lg ${item.danger ? 'bg-error/10 text-error' : 'bg-base-300/50'}`}>
                <item.icon className="text-xl" />
              </div>
              <div className="flex-1 text-left">
                <p className={`font-medium text-sm ${item.danger ? 'text-error' : ''}`}>{item.label}</p>
                <p className="text-xs text-base-content/50">{item.description}</p>
              </div>
              {item.toggle ? (
                <input type="checkbox" className="toggle toggle-primary toggle-sm" checked={item.toggleValue} readOnly />
              ) : (
                <IoChevronForwardOutline className="text-base-content/30" />
              )}
            </button>
          ))}
        </motion.div>
      ))}
    </div>
  );
};

export default SettingsPage;
