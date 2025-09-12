
import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-ctdavid-dark">
      <div className="text-center">
        <h1 className="text-7xl font-bold mb-4 text-ctdavid-red">404</h1>
        <p className="text-xl text-ctdavid-white mb-6">Oops! Página não encontrada</p>
        <Button asChild className="bg-ctdavid-red hover:bg-ctdavid-red/80">
          <Link to="/">Voltar para o Dashboard</Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
