package backend.com.service;

import backend.com.dto.ProductRequest;
import backend.com.entity.Category;
import backend.com.entity.Product;
import backend.com.repository.CategoryRepository;
import backend.com.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
    }

    public Product createProduct(ProductRequest request) {
        if (productRepository.existsByPartNumber(request.getPartNumber())) {
            throw new RuntimeException("Part number already exists: " + request.getPartNumber());
        }

        Product product = new Product();
        applyRequest(product, request);
        return productRepository.save(product);
    }

    public Product updateProduct(Long id, ProductRequest request) {
        Product existing = getProductById(id);
        applyRequest(existing, request);
        return productRepository.save(existing);
    }

    public void deleteProduct(Long id) {
        productRepository.delete(getProductById(id));
    }

    public Product toggleStatus(Long id) {
        Product product = getProductById(id);
        product.setStatus(product.getStatus() == Product.Status.ACTIVE
                ? Product.Status.INACTIVE
                : Product.Status.ACTIVE);
        return productRepository.save(product);
    }

    private void applyRequest(Product product, ProductRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found with id: " + request.getCategoryId()));

        product.setPartNumber(request.getPartNumber());
        product.setProductName(request.getProductName());
        product.setCategory(category);
        product.setBrand(request.getBrand());
        product.setVehicleModel(request.getVehicleModel());
        product.setDescription(request.getDescription());
        product.setUnit(request.getUnit());
        product.setMinimumStock(request.getMinimumStock() != null ? request.getMinimumStock() : 0);

        if (request.getStatus() != null) {
            product.setStatus(Product.Status.valueOf(request.getStatus()));
        }
    }
}