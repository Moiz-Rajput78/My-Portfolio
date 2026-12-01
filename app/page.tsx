import HomeView from "@/components/HomeView";

/**
 * The server renders the classic page (all content in the initial HTML for SEO);
 * on the client `HomeView` picks the 3D room or the classic view.
 */
export default function Page() {
  return <HomeView />;
}
