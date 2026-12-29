from rest_framework.routers import DefaultRouter

from .api_views import ContactMessageViewSet, FactoryImageViewSet, SiteSettingViewSet, DashboardSummaryViewSet
from news.api_views import NewsImageViewSet, NewsItemViewSet
from products.api_views import CategoryViewSet, ProductViewSet

router = DefaultRouter()
router.register("messages", ContactMessageViewSet, basename="contact-message")
router.register("factory-images", FactoryImageViewSet, basename="factory-image")
router.register("site-settings", SiteSettingViewSet, basename="site-settings")
router.register("dashboard-summary", DashboardSummaryViewSet, basename="dashboard-summary")
router.register("news", NewsItemViewSet, basename="news-item")
router.register("news-images", NewsImageViewSet, basename="news-image")
router.register("categories", CategoryViewSet, basename="category")
router.register("products", ProductViewSet, basename="product")

urlpatterns = router.urls
