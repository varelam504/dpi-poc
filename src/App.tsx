import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { AppProvider } from './context/AppContext';
import { InventoryDetailPage } from './pages/InventoryDetailPage';
import { InventoryFormPage } from './pages/InventoryFormPage';
import { InventoryListPage } from './pages/InventoryListPage';
import { LoginPage } from './pages/LoginPage';
import { MaintenanceDetailPage } from './pages/MaintenanceDetailPage';
import { MaintenanceFormPage } from './pages/MaintenanceFormPage';
import { MaintenanceListPage } from './pages/MaintenanceListPage';
import { MovementDetailPage } from './pages/MovementDetailPage';
import { MovementFormPage } from './pages/MovementFormPage';
import { MovementsListPage } from './pages/MovementsListPage';
import { ScannerPage } from './pages/ScannerPage';
import { UserFormPage } from './pages/UserFormPage';
import { UsersListPage } from './pages/UsersListPage';
import { WorkspacePage } from './pages/WorkspacePage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<AppLayout />}>
            <Route path="/" element={<WorkspacePage />} />

            {/* Inventario (listado, escáner, ficha, formulario y movimientos maestro-detalle) */}
            <Route path="/inventario" element={<InventoryListPage />} />
            <Route path="/inventario/escaner" element={<ScannerPage />} />
            <Route path="/inventario/nuevo" element={<InventoryFormPage />} />
            <Route
              path="/inventario/movimientos"
              element={<MovementsListPage />}
            />
            <Route
              path="/inventario/movimientos/nuevo"
              element={<MovementFormPage />}
            />
            <Route
              path="/inventario/movimientos/:id"
              element={<MovementDetailPage />}
            />
            <Route path="/inventario/:code" element={<InventoryDetailPage />} />
            <Route
              path="/inventario/:code/editar"
              element={<InventoryFormPage />}
            />

            {/* Mantenimiento sincronizado con Inventario */}
            <Route path="/mantenimiento" element={<MaintenanceListPage />} />
            <Route
              path="/mantenimiento/:code"
              element={<MaintenanceDetailPage />}
            />
            <Route
              path="/mantenimiento/:code/registrar"
              element={<MaintenanceFormPage />}
            />

            {/* Control de Usuarios (sin Sede) */}
            <Route path="/usuarios" element={<UsersListPage />} />
            <Route path="/usuarios/nuevo" element={<UserFormPage />} />
            <Route path="/usuarios/:id/editar" element={<UserFormPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
