# Svelte & SvelteKit Standards

## Component Structure

### 1. Component Organization
Components should follow this order:
```svelte
<script lang="ts">
  // 1. Imports
  import { onMount } from 'svelte';
  import type { ComponentProps } from 'svelte';
  
  // 2. Props (with $props rune in Svelte 5)
  let { title, items }: { title: string; items: string[] } = $props();
  
  // 3. State ($state rune in Svelte 5)
  let count = $state(0);
  
  // 4. Derived state ($derived rune in Svelte 5)
  let doubled = $derived(count * 2);
  
  // 5. Functions
  function handleClick() {
    count++;
  }
  
  // 6. Lifecycle hooks
  onMount(() => {
    console.log('Component mounted');
  });
</script>

<!-- 7. Template -->
<div>
  <!-- Content here -->
</div>

<!-- 8. Styles -->
<style>
  div {
    /* Styles here */
  }
</style>
```

### 2. Component Naming
- **PascalCase for component files**: `UserProfile.svelte`, `LoginForm.svelte`
- **Descriptive names**: Names should indicate what the component does.
- **Composition over nesting**: Prefer flat component structures.

### 3. Props
- **Destructure props clearly**: Use TypeScript to type props explicitly.
- **Provide defaults when appropriate**: Use default values for optional props.
  ```svelte
  <script lang="ts">
    let { 
      title, 
      count = 0,
      onComplete 
    }: { 
      title: string; 
      count?: number;
      onComplete?: () => void;
    } = $props();
  </script>
  ```

### 4. Reactivity (Svelte 5 Runes)
- **Use `$state` for reactive state**: Replace old `let` declarations with `$state`.
- **Use `$derived` for computed values**: Replace `$:` reactive statements with `$derived`.
- **Use `$effect` for side effects**: Replace `$:` side effects with `$effect`.
  ```svelte
  <script lang="ts">
    let count = $state(0);
    let doubled = $derived(count * 2);
    
    $effect(() => {
      console.log(`Count is now ${count}`);
    });
  </script>
  ```

### 5. Event Handlers
- **Inline for simple handlers**: Use inline handlers for simple operations.
- **Extract complex logic**: Create named functions for complex event handling.
- **Type events**: Properly type event objects.
  ```svelte
  <script lang="ts">
    function handleSubmit(event: SubmitEvent) {
      event.preventDefault();
      // Handle form submission
    }
  </script>
  
  <form on:submit={handleSubmit}>
    <!-- Form fields -->
  </form>
  ```

### 6. Component Communication
- **Props down**: Pass data down via props.
- **Events up**: Emit events for child-to-parent communication.
- **Stores for shared state**: Use Svelte stores for state that needs to be shared across components.
- **Context for deep passing**: Use `setContext`/`getContext` for deeply nested data.

### 7. Stores
- **Keep stores in `$lib/stores`**: Centralize store definitions.
- **Name stores descriptively**: `userStore`, `authStore`, `themeStore`
- **Use derived stores**: Leverage `derived` for computed store values.
  ```typescript
  // $lib/stores/auth.ts
  import { writable, derived } from 'svelte/store';
  
  export const user = writable<User | null>(null);
  export const isAuthenticated = derived(user, $user => $user !== null);
  ```

### 8. SvelteKit Specific

#### Routes
- **Feature-based organization**: Group related routes together.
- **Use `+page.svelte`**: Page components.
- **Use `+page.ts`**: Page load functions (runs on both client and server).
- **Use `+page.server.ts`**: Server-only page load functions.
- **Use `+layout.svelte`**: Shared layouts.
- **Use `+server.ts`**: API endpoints.

#### Load Functions
- **Keep load functions simple**: Fetch only what's needed for the page.
- **Use `throw error()`**: For 404s and other errors.
  ```typescript
  // +page.ts
  import { error } from '@sveltejs/kit';
  import type { PageLoad } from './$types';
  
  export const load: PageLoad = async ({ params, fetch }) => {
    const response = await fetch(`/api/users/${params.id}`);
    
    if (!response.ok) {
      throw error(404, 'User not found');
    }
    
    return {
      user: await response.json()
    };
  };
  ```

#### Form Actions
- **Use form actions for mutations**: Leverage SvelteKit's form handling.
- **Progressive enhancement**: Forms should work without JavaScript.
  ```typescript
  // +page.server.ts
  import type { Actions } from './$types';
  
  export const actions = {
    default: async ({ request }) => {
      const data = await request.formData();
      // Handle form submission
      return { success: true };
    }
  } satisfies Actions;
  ```

### 9. Styling
- **Scoped styles**: Use component-scoped styles by default.
- **CSS variables for theming**: Use CSS custom properties for theme values.
- **Avoid deep selectors**: Keep styles flat and specific to the component.
- **Use `:global()` sparingly**: Only when absolutely necessary.

### 10. Accessibility
- **Semantic HTML**: Use appropriate HTML elements (`button`, `nav`, `main`, etc.).
- **ARIA labels**: Add labels for screen readers when needed.
- **Keyboard navigation**: Ensure all interactive elements are keyboard accessible.
- **Focus management**: Handle focus states properly in modals and dynamic content.

### 11. Performance
- **Lazy load components**: Use dynamic imports for large components.
  ```typescript
  const HeavyComponent = () => import('$lib/components/HeavyComponent.svelte');
  ```
- **Use `{#key}` blocks**: Force re-rendering when needed.
- **Avoid unnecessary reactivity**: Don't make everything reactive.
- **Optimize images**: Use SvelteKit's image optimization features.

## Project Aliases
- **`$lib`**: Points to `src/lib` - use for all internal imports.
- **`$app`**: SvelteKit app imports (`$app/environment`, `$app/navigation`, etc.).

