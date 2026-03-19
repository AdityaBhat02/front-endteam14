import './InputField.css';

export default function InputField({
  label,
  type = 'text',
  id,
  icon,
  value,
  onChange,
  required = false,
  ...props
}) {
  return (
    <div className={`input-group ${icon ? 'has-icon' : ''}`}>
      <input
        type={type}
        id={id}
        className="input-field"
        placeholder={label}
        value={value}
        onChange={onChange}
        required={required}
        {...props}
      />
      <label htmlFor={id} className="input-label">
        {label}
      </label>
      {icon && <span className="input-icon">{icon}</span>}
    </div>
  );
}
