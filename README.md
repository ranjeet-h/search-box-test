# GitHub User Search

Live Demo: [https://search-box-test-three.vercel.app/](https://search-box-test-three.vercel.app/)

This project is a high-performance, real-time search interface for finding GitHub users. It's built with advanced optimizations to ensure a smooth and responsive user experience, even under heavy use.

## Features

-   **Real-Time Search**: Fetches and displays GitHub users as you type.
-   **Search History & Suggestions**: Remembers your recent searches and provides suggestions for faster access.
-   **Infinite Scrolling**: Seamlessly loads more results as you scroll down the list.
-   **Dynamic Image Loading**: Efficiently handles image loading and provides fallback identicons for broken images.
-   **Loading Indicators**: Clear visual cues for loading states, ensuring users know what's happening.

## Performance Optimizations

Here are some of the key optimizations implemented:

-   **Debouncing**: User input is debounced to prevent excessive API calls while the user is typing, reducing network traffic and server load.
-   **Request Caching**: Successful API responses are cached in memory. This means that if you search for the same term again, the results are loaded instantly from the cache, avoiding unnecessary network requests.
-   **Request Cancellation**: Leverages the `AbortController` to cancel any pending API requests when a new search is initiated. This prevents race conditions and ensures that only the results for the most recent search term are displayed.
-   **Rate Limiting**: An additional layer of protection to ensure that API requests are not sent more frequently than every 500ms, respecting the GitHub API rate limits and preventing the client from being blocked.
-   **Efficient Scrolling**: Implements a virtualized list by only rendering the visible items and loading more on-demand as the user scrolls. This ensures smooth performance even with thousands of search results.
-   **Lazy-Loaded Images**: Avatars are loaded lazily as they enter the viewport, which significantly improves the initial load time and reduces bandwidth consumption.
-   **React Memoization**: Utilizes `useMemo` and `useCallback` hooks to memoize expensive computations and prevent unnecessary re-renders of components, leading to a more efficient and responsive UI.

## Getting Started

Follow these instructions to get the project up and running on your local machine.

### Prerequisites

-   Node.js (v18 or later)
-   npm

### Installation

1.  Clone the repository:
    ```sh
    git clone https://github.com/ranjeet-h/search-box-test.git
    cd search-box-test
    ```

2.  Install the dependencies:
    ```sh
    npm install
    ```

### Running the Project

-   **Development Mode**:
    To start the development server with hot-reloading, run:
    ```sh
    npm run dev
    ```
    Open [http://localhost:5173](http://localhost:5173) to view it in the browser.

-   **Production Build**:
    To create a production-ready build of the application, run:
    ```sh
    npm run build
    ```
    This will generate a `dist` folder with the optimized and minified assets.

-   **Preview Production Build**:
    To serve the production build locally, run:
    ```sh
    npm run preview
    ```

## Technologies Used

-   **React 19**
-   **TypeScript**
-   **Vite**
-   **ESLint** for code quality


