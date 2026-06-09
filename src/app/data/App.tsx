import { RouterProvider } from 'react-router-dom';
import { router } from './routes';

export default function App() {
  return (
    <div style={{ width: '100%', height: '100%' }}>
      <RouterProvider router={router} />
    </div>
  );
}
