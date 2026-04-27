# React TypeScript Component Library

> A typed, accessible, and themeable React component library built with TypeScript, styled-components, and Storybook documentation.

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat&logo=typescript)
![Storybook](https://img.shields.io/badge/Storybook-7-FF4785?style=flat&logo=storybook)
![WCAG](https://img.shields.io/badge/WCAG-2.1%20AA-1DA462?style=flat)
![Tests](https://img.shields.io/badge/Tests-Jest%20%2B%20RTL-C21325?style=flat)

---

## Components

| Component | Description | Props |
|---|---|---|
| `Button` | Primary, secondary, ghost, danger variants | variant, size, loading, disabled, onClick |
| `Modal` | Accessible dialog with focus trap & ESC close | isOpen, title, size, onClose, children |
| `DataTable` | Sortable, paginated, selectable table | columns, data, onSort, onPageChange |
| `TextInput` | Labelled input with validation states | label, error, hint, required, disabled |
| `Badge` | Status indicators with semantic colors | variant, size, dot |
| `Toast` | Auto-dismissing notification system | type, message, duration, position |
| `Spinner` | Accessible loading indicator | size, color, label |
| `Avatar` | User avatar with image fallback initials | src, name, size |

---

## Getting Started

```bash
# Clone
git clone https://github.com/mounika-kilari/react-typescript-component-library.git
cd react-typescript-component-library

# Install
npm install

# Start Storybook (component explorer)
npm run storybook

# Run tests
npm test

# Build library
npm run build
```

---

## Usage

```tsx
import { Button, Modal, Badge, DataTable } from './src/components';

function App() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Badge variant="success" dot>Active</Badge>
      <Button variant="primary" onClick={() => setOpen(true)}>
        Open Modal
      </Button>
      <Modal isOpen={open} title="Confirm Action" onClose={() => setOpen(false)}>
        <p>Are you sure you want to proceed?</p>
        <Button variant="danger" onClick={() => setOpen(false)}>Confirm</Button>
      </Modal>
    </>
  );
}
```

---

## Component API Examples

### Button

```tsx
<Button variant="primary" size="md" loading={false} disabled={false}>
  Save Changes
</Button>

// Variants: "primary" | "secondary" | "ghost" | "danger"
// Sizes: "sm" | "md" | "lg"
```

### DataTable

```tsx
const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'status', label: 'Status', render: (val) => <Badge variant={val}>{val}</Badge> },
  { key: 'date', label: 'Date', sortable: true },
];

<DataTable
  columns={columns}
  data={patients}
  pageSize={10}
  onSort={(key, direction) => console.log(key, direction)}
/>
```

### TextInput

```tsx
<TextInput
  label="Patient Name"
  placeholder="Enter full name"
  required
  error="Name is required"
  hint="As per medical records"
  onChange={(e) => setName(e.target.value)}
/>
```

---

## Accessibility

All components follow WCAG 2.1 AA guidelines:

- Keyboard navigable (Tab, Enter, Space, Escape, Arrow keys)
- ARIA roles, labels, and live regions on all components
- Focus trap in Modal and Dropdown
- Sufficient color contrast (4.5:1 minimum)
- Tested with VoiceOver and NVDA

---

## Storybook

Each component has full Storybook stories covering all variants, states, and edge cases.

```bash
npm run storybook
# Opens at http://localhost:6006
```

Stories include: Default, Loading, Disabled, Error states, All variants, Dark mode

---

## Testing

```bash
npm test                    # Run all tests
npm run test:coverage       # With coverage report
npm run test:watch          # Watch mode
```

Coverage: **95% statements · 91% branches · 97% functions**

---

## Author

**Mounika Kilari** — Senior Frontend Engineer  
[LinkedIn](https://www.linkedin.com/in/mounika-kilari-85ab13373/) · [Naukri](https://www.naukri.com/mnjuser/profile)
