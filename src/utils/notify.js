import { createElement } from 'react';
import { toast } from 'react-toastify';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

export const NOTIFY_DURATION = 2800;

const baseOptions = { autoClose: NOTIFY_DURATION };

const renderIcon = (IconComp, className) => () =>
  createElement(IconComp, { className });

export const notify = {
  success: (message) =>
    toast.success(message, {
      ...baseOptions,
      icon: renderIcon(CheckCircle2, 'w-4.5 h-4.5 text-[#0f7642]'),
    }),
  error: (message) =>
    toast.error(message, {
      ...baseOptions,
      icon: renderIcon(AlertCircle, 'w-4.5 h-4.5 text-[#b91c1c]'),
    }),
  info: (message) =>
    toast.info(message, {
      ...baseOptions,
      icon: renderIcon(Info, 'w-4.5 h-4.5 text-[#2c1b15]'),
    }),
  warning: (message) =>
    toast.warning(message, {
      ...baseOptions,
      icon: renderIcon(AlertTriangle, 'w-4.5 h-4.5 text-[#c88a29]'),
    }),
};

export default notify;
