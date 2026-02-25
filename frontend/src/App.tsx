import { createRouter, createRoute, createRootRoute, RouterProvider, Outlet } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import BiomassSourcingListPage from './pages/BiomassSourcingListPage';
import BiomassSourcingFormPage from './pages/BiomassSourcingFormPage';
import BiocharProductionPage from './pages/BiocharProductionPage';
import MoistureMeterReadingFormPage from './pages/MoistureMeterReadingFormPage';
import WeightMeasurementsFormPage from './pages/WeightMeasurementsFormPage';
import TemperatureReadingsFormPage from './pages/TemperatureReadingsFormPage';
import BiocharAshMeasurementsFormPage from './pages/BiocharAshMeasurementsFormPage';
import MixingBiocharManureFormPage from './pages/MixingBiocharManureFormPage';
import ProductionCycleListPage from './pages/ProductionCycleListPage';
import ProductionCycleDetailPage from './pages/ProductionCycleDetailPage';
import SettingsPage from './pages/SettingsPage';

const rootRoute = createRootRoute({
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const biomassSourcingListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/biomass-sourcing',
  component: BiomassSourcingListPage,
});

const biomassSourcingFormRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/biomass-sourcing/new',
  component: BiomassSourcingFormPage,
});

const biocharProductionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/biochar-production',
  component: BiocharProductionPage,
});

const moistureMeterRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/biochar-production/moisture-meter',
  component: MoistureMeterReadingFormPage,
});

const weightMeasurementsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/biochar-production/weight-measurements',
  component: WeightMeasurementsFormPage,
});

const temperatureReadingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/biochar-production/temperature-readings',
  component: TemperatureReadingsFormPage,
});

const biocharAshRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/biochar-production/biochar-ash',
  component: BiocharAshMeasurementsFormPage,
});

const mixingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/biochar-production/mixing',
  component: MixingBiocharManureFormPage,
});

const productionCycleListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/production-cycles',
  component: ProductionCycleListPage,
});

const productionCycleDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/production-cycles/$cycleId',
  component: ProductionCycleDetailPage,
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings',
  component: SettingsPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  biomassSourcingListRoute,
  biomassSourcingFormRoute,
  biocharProductionRoute,
  moistureMeterRoute,
  weightMeasurementsRoute,
  temperatureReadingsRoute,
  biocharAshRoute,
  mixingRoute,
  productionCycleListRoute,
  productionCycleDetailRoute,
  settingsRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  );
}

export default App;
