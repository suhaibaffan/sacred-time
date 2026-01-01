# Quick Integration Guide

## Vanilla HTML/JavaScript

### Option 1: Simple Script Tag

```html
<!DOCTYPE html>
<html>
<head>
  <link rel="stylesheet" href="path/to/sacred-time/styles.css">
</head>
<body>
  <div id="islamic-date"></div>
  
  <script src="path/to/sacred-time/index.umd.js"></script>
  <script>
    SacredTime.initSacredTime({
      target: 'islamic-date',
      autoDetectLocation: true
    });
  </script>
</body>
</html>
```

### Option 2: NPM + Bundler

```bash
npm install @sacred-time/web
```

```javascript
import { initSacredTime } from '@sacred-time/web';
import '@sacred-time/web/dist/styles.css';

initSacredTime({
  target: 'islamic-date',
  autoDetectLocation: true
});
```

## React

```bash
npm install @sacred-time/web react
```

```tsx
import { SacredTimeWidget } from '@sacred-time/web';
import '@sacred-time/web/dist/styles.css';

function App() {
  return (
    <div>
      <h1>My Website</h1>
      <SacredTimeWidget autoDetectLocation={true} />
    </div>
  );
}
```

## Vue (via Vanilla Plugin)

```vue
<template>
  <div ref="widgetContainer"></div>
</template>

<script>
import { initSacredTime } from '@sacred-time/web';
import '@sacred-time/web/dist/styles.css';

export default {
  mounted() {
    initSacredTime({
      target: this.$refs.widgetContainer,
      autoDetectLocation: true
    });
  }
};
</script>
```

## WordPress

Add to your theme's `functions.php`:

```php
function enqueue_sacred_time() {
    wp_enqueue_script('sacred-time', 'https://cdn.jsdelivr.net/npm/@sacred-time/web/dist/index.umd.js', [], '1.0.0', true);
    wp_enqueue_style('sacred-time', 'https://cdn.jsdelivr.net/npm/@sacred-time/web/dist/styles.css', [], '1.0.0');
}
add_action('wp_enqueue_scripts', 'enqueue_sacred_time');
```

Then in your template:

```html
<div id="islamic-date"></div>
<script>
  SacredTime.initSacredTime({
    target: 'islamic-date',
    autoDetectLocation: true
  });
</script>
```

## Custom Styling

```css
/* Override default styles */
.sacred-time__container {
  background: linear-gradient(135deg, #your-color-1, #your-color-2);
  border-radius: 8px;
  padding: 1.5rem;
}

.sacred-time__day {
  font-size: 3rem;
  color: #your-color;
}
```

