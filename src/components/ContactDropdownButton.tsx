import React from 'react';

interface ContactDropdownButtonProps {
  label: string;
  emailLabel?: string;
  whatsappLabel?: string;
  placement?: 'bottom' | 'top';
  theme?: 'light' | 'dark';
  showChevron?: boolean;
}

const SUPPORT_EMAIL_HREF = 'mailto:support@defibeo.com';
const WHATSAPP_HREF = 'https://wa.me/447723501018';

export const ContactDropdownButton: React.FC<ContactDropdownButtonProps> = ({
  label,
  emailLabel = 'Email',
  whatsappLabel = 'WhatsApp',
}) => {
  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const choice = e.target.value;
    e.target.value = '';

    if (choice === 'email') {
      const link = document.createElement('a');
      link.href = SUPPORT_EMAIL_HREF;
      link.click();
    } else if (choice === 'whatsapp') {
      const link = document.createElement('a');
      link.href = WHATSAPP_HREF;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
    }
  };

  return (
    <div className="defibeo-vitrine-btn-primary defibeo-vitrine-left-focusable">
      <span>{label}</span>
      <select
        aria-label={label}
        defaultValue=""
        onChange={handleSelectChange}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0,
          cursor: 'pointer',
          appearance: 'none',
        }}
      >
        <option value="" disabled hidden>
          {label}
        </option>
        <option value="email">{emailLabel}</option>
        <option value="whatsapp">{whatsappLabel}</option>
      </select>
    </div>
  );
};
