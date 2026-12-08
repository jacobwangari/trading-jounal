import PillGroup from './PillGroup.jsx';

// Yes / No / (unset) control for the true / false / null fields.
export default function TriState({ value, onChange, yes = 'Yes', no = 'No' }) {
  const current = value === true ? 'yes' : value === false ? 'no' : null;
  return (
    <PillGroup
      options={[{ value: 'yes', label: yes }, { value: 'no', label: no }]}
      value={current}
      onChange={(v) => onChange(v === 'yes' ? true : v === 'no' ? false : null)}
    />
  );
}
