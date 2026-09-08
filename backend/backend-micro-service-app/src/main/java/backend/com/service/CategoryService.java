package backend.com.service;

import backend.com.entity.Category;
import backend.com.repository.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found with id: " + id));
    }

    public Category createCategory(Category category) {
        if (categoryRepository.existsByCategoryName(category.getCategoryName())) {
            throw new RuntimeException("Category already exists: " + category.getCategoryName());
        }
        return categoryRepository.save(category);
    }

    public Category updateCategory(Long id, Category updated) {
        Category existing = getCategoryById(id);
        existing.setCategoryName(updated.getCategoryName());
        existing.setDescription(updated.getDescription());
        existing.setStatus(updated.getStatus());
        return categoryRepository.save(existing);
    }

    public void deleteCategory(Long id) {
        categoryRepository.delete(getCategoryById(id));
    }

    public Category toggleStatus(Long id) {
        Category category = getCategoryById(id);
        category.setStatus(category.getStatus() == Category.Status.ACTIVE
                ? Category.Status.INACTIVE
                : Category.Status.ACTIVE);
        return categoryRepository.save(category);
    }
}