# 🎨 Theme Quick Reference Guide

## Color Palette

### Primary Colors
```
Purple:  #8B5CF6  (hsl(262 83% 58%))  - Main brand color
Cyan:    #06B6D4  (hsl(189 94% 43%))  - Secondary actions
Coral:   #EC4899  (hsl(340 82% 52%))  - Accent highlights
```

### Semantic Colors
```
Success: #059669  (hsl(142 76% 36%))  - Positive actions
Warning: #F59E0B  (hsl(38 92% 50%))   - Alerts
Error:   #DC2626  (hsl(0 72% 51%))    - Destructive actions
```

---

## Gradient Combinations

### Primary Gradient (Purple → Cyan)
```css
background: linear-gradient(135deg, #8B5CF6, #06B6D4);
```
**Use for:** Hero sections, primary buttons, feature highlights

### Accent Gradient (Coral → Amber)
```css
background: linear-gradient(135deg, #EC4899, #F59E0B);
```
**Use for:** Call-to-action sections, special highlights

---

## Utility Classes

### Text Effects
```jsx
<h1 className="gradient-text">Gradient Text</h1>
```

### Backgrounds
```jsx
<div className="gradient-primary">Purple to Cyan</div>
<div className="gradient-accent">Coral to Amber</div>
<div className="gradient-subtle">Subtle background</div>
```

### Shadows
```jsx
<div className="shadow-elegant">Soft shadow</div>
<div className="shadow-glow">Glowing shadow</div>
```

### Animations
```jsx
<div className="animate-float">Floating effect</div>
<div className="animate-pulse-slow">Slow pulse</div>
<div className="hover-lift">Lift on hover</div>
```

### Transitions
```jsx
<div className="transition-smooth">Smooth transition</div>
<div className="transition-bounce">Bouncy transition</div>
```

---

## Component Patterns

### Feature Card
```jsx
<Card className="hover-lift bg-card/80 backdrop-blur-sm transition-smooth group">
  <CardHeader>
    <div className="w-14 h-14 gradient-primary rounded-xl flex items-center justify-center shadow-elegant group-hover:shadow-glow transition-smooth">
      <Icon className="w-7 h-7 text-white" />
    </div>
    <CardTitle>Feature Title</CardTitle>
  </CardHeader>
  <CardContent>
    <CardDescription>Feature description</CardDescription>
  </CardContent>
</Card>
```

### Hero Button
```jsx
<Button 
  size="lg" 
  className="shadow-elegant hover:shadow-glow transition-smooth"
>
  Get Started
</Button>
```

### Step Indicator
```jsx
<div className="w-20 h-20 gradient-primary text-white rounded-2xl flex items-center justify-center text-3xl font-bold shadow-elegant group-hover:shadow-glow transition-smooth group-hover:scale-110 transition-bounce">
  1
</div>
```

---

## Design Tokens

### Border Radius
```
--radius: 0.75rem (12px)
lg: 0.75rem
md: 0.5rem (8px)
sm: 0.25rem (4px)
```

### Spacing Scale
```
Base unit: 0.25rem (4px)
Common: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64
```

### Typography Scale
```
xs:   0.75rem (12px)
sm:   0.875rem (14px)
base: 1rem (16px)
lg:   1.125rem (18px)
xl:   1.25rem (20px)
2xl:  1.5rem (24px)
3xl:  1.875rem (30px)
4xl:  2.25rem (36px)
5xl:  3rem (48px)
6xl:  3.75rem (60px)
```

---

## Best Practices

### ✅ Do
- Use gradient-text for main headings
- Apply hover-lift to interactive cards
- Use shadow-elegant for subtle depth
- Apply transition-smooth for most animations
- Use semantic color tokens (primary, secondary, etc.)

### ❌ Don't
- Don't use raw color values (use CSS variables)
- Don't overuse gradients (use purposefully)
- Don't stack multiple animations
- Don't use glow effects on every element
- Don't forget hover states

---

## Accessibility

### Contrast Ratios
- Text on background: 4.5:1 minimum
- Large text: 3:1 minimum
- Interactive elements: 3:1 minimum

### Focus States
All interactive elements have visible focus indicators using the ring color.

### Color Blindness
The color palette is designed to be distinguishable for common types of color blindness.

---

## Browser Support

### Modern Features Used
- CSS Variables (all modern browsers)
- Backdrop Filter (Safari 9+, Chrome 76+, Firefox 103+)
- CSS Grid (all modern browsers)
- CSS Animations (all modern browsers)

### Fallbacks
- Backdrop blur has solid background fallback
- Gradients have solid color fallback
- Animations degrade gracefully

---

## Performance Tips

### Optimize Animations
```css
/* Use transform and opacity for best performance */
.hover-lift {
  transform: translateY(-4px);  /* GPU accelerated */
}
```

### Reduce Repaints
```css
/* Avoid animating properties that cause layout */
/* Good: transform, opacity */
/* Bad: width, height, top, left */
```

---

## Quick Start

1. **Import the theme** (already done in index.css)
2. **Use semantic tokens** for colors
3. **Apply utility classes** for effects
4. **Test in light and dark mode**
5. **Verify accessibility**

---

**Last Updated**: 2025-12-13  
**Version**: 1.0.0  
**Status**: ✅ Production Ready
