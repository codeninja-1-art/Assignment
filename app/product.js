import { StyleSheet, Text, View, StatusBar, TextInput, TouchableOpacity, FlatList, Switch, ScrollView, Image } from "react-native";
import { useState, useEffect } from "react";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";

export default function Product() {
  const [productName, setProductName] = useState("");
  const [filterCategory, setFilterCategory] = useState(""); 
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("");
  const [image, setImage] = useState(null);
  const [products, setProducts] = useState([]);
  const [editProductId, setEditProductId] = useState(null);
  const [isDark, setIsDark] = useState(false);

  const API_URL = "http://10.122.20.217:4000/api/products";

  // Fetch products
  const fetchProducts = async () => {
    try {
      const res = await axios.get(API_URL);
      setProducts(res.data);
    } catch (err) {
      console.log("Fetch error:", err.message);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Pick image
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      alert("Permission to access gallery is required!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) setImage(result.assets[0].uri);
  };

  // Save or update product
  const handleSaveProduct = async () => {
    if (!productName || !category || !price) {
      alert("Please fill Product Name, Category, and Price.");
      return;
    }

    const parsedPrice = Number(price);
    const parsedStock = stockQuantity ? Number(stockQuantity) : 0;

    if (isNaN(parsedPrice) || parsedPrice < 0) {
      alert("Price must be a positive number.");
      return;
    }
    if (isNaN(parsedStock) || parsedStock < 0) {
      alert("Stock Quantity must be a positive number.");
      return;
    }

    const formData = new FormData();
    formData.append("productName", productName);
    formData.append("category", category);
    formData.append("price", parsedPrice);
    formData.append("stockQuantity", parsedStock);

    if (image && !image.startsWith("http")) {
      formData.append("photo", {
        uri: image,
        name: "photo.jpg",
        type: "image/jpeg",
      });
    }

    try {
      if (editProductId) {
        await axios.put(`${API_URL}/update/${editProductId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setEditProductId(null);
      } else {
        await axios.post(`${API_URL}/add`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      setProductName("");
      setCategory("");
      setPrice("");
      setStockQuantity("");
      setImage(null);
      fetchProducts();
    } catch (err) {
      console.log("Save error:", err.response?.data || err.message);
      alert("Failed to save product. Check console.");
    }
  };

  // Edit product
  const handleEditProduct = (product) => {
    setProductName(product.productName);
    setCategory(product.category);
    setPrice(product.price.toString());
    setStockQuantity(product.stockQuantity.toString());
    setEditProductId(product._id);
    if (product.image) {
      setImage(`http://10.122.20.217:4000/uploads/${product.image}`);
    } else {
      setImage(null);
    }
  };

  // Delete product
  const handleDeleteProduct = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchProducts();
    } catch (err) {
      console.log("Delete error:", err.message);
    }
  };

  const themestyles = isDark ? darkStyles : lightStyles;

  // Filtering products by category
  const filteredProducts = products.filter((item) =>
    filterCategory
      ? item.category.toLowerCase().includes(filterCategory.toLowerCase())
      : true
  );

  const renderItem = ({ item }) => (
    <View style={themestyles.product}>
      <View style={themestyles.productTextContainer}>
        <Text style={themestyles.productText}>Name: {item.productName}</Text>
        <Text style={themestyles.productText}>Category: {item.category}</Text>
        <Text style={themestyles.productText}>Price: ${item.price}</Text>
        <Text style={themestyles.productText}>Stock: {item.stockQuantity}</Text>
        {item.image && (
          <Image
            source={{ uri: `http://10.122.20.217:4000/uploads/${item.image}` }}
            style={{ width: 100, height: 100, marginTop: 5, borderRadius: 8 }}
          />
        )}
      </View>
      <View style={themestyles.productActions}>
        <TouchableOpacity style={themestyles.editButton} onPress={() => handleEditProduct(item)}>
          <Text style={themestyles.buttonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={themestyles.deleteButton} onPress={() => handleDeleteProduct(item._id)}>
          <Text style={themestyles.buttonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: themestyles.container.backgroundColor }}>
      <StatusBar barStyle="dark-content" backgroundColor="skyblue" />

      <ScrollView
        style={{ width: "100%" }}
        contentContainerStyle={{ alignItems: "center", paddingTop: 50 }}
      >
        <Text style={themestyles.title}>Product Inventory App</Text>
        <Switch value={isDark} onValueChange={setIsDark} />

        <TextInput
          style={themestyles.input}
          placeholder="Product Name"
          placeholderTextColor={isDark ? "#aaa" : "#555"}
          value={productName}
          onChangeText={setProductName}
        />
        <TextInput
          style={themestyles.input}
          placeholder="Category"
          placeholderTextColor={isDark ? "#aaa" : "#555"}
          value={category}
          onChangeText={setCategory}
        />
        <TextInput
          style={themestyles.input}
          placeholder="Price"
          keyboardType="numeric"
          placeholderTextColor={isDark ? "#aaa" : "#555"}
          value={price}
          onChangeText={setPrice}
        />
        <TextInput
          style={themestyles.input}
          placeholder="Stock Quantity"
          keyboardType="numeric"
          placeholderTextColor={isDark ? "#aaa" : "#555"}
          value={stockQuantity}
          onChangeText={setStockQuantity}
        />

        <TouchableOpacity style={themestyles.imageaddButton} onPress={pickImage}>
          <Text style={themestyles.addButtonText}>{image ? "Change Image" : "Pick Image"}</Text>
        </TouchableOpacity>

        {image && (
          <Image
            source={{ uri: image }}
            style={{ width: 150, height: 150, marginBottom: 10, borderRadius: 10 }}
          />
        )}

        <TouchableOpacity style={themestyles.addButton} onPress={handleSaveProduct}>
          <Text style={themestyles.addButtonText}>{editProductId ? "Update Product" : "Add Product"}</Text>
        </TouchableOpacity>

        {/* Filter input for category */}
        <TextInput
          style={themestyles.input}
          placeholder="Filter by Category"
          placeholderTextColor={isDark ? "#aaa" : "#555"}
          value={filterCategory}
          onChangeText={setFilterCategory}
        />

        <TouchableOpacity 
          style={themestyles.refreshButton} 
          onPress={fetchProducts}>
          <Text style={themestyles.refreshButtonText}>Refresh Products</Text>
        </TouchableOpacity>

      </ScrollView>

      <FlatList
        data={filteredProducts}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingBottom: 40, alignItems: "center" }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

// Styles
const lightStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white", alignItems: "center", paddingTop: 50 },
  title: { fontSize: 30, fontWeight: "bold", color: "dodgerblue", marginRight: 10 },
  input: { borderWidth: 2, borderRadius: 7, borderColor: "blue", padding: 10, width: "75%", height: 50, marginBottom: 10, fontSize: 18, color: "black" },
  productTextContainer: { flexDirection: "column", marginRight: 10 },
  imageaddButton:{backgroundColor: "blue", paddingVertical: 15, width: "75%", borderRadius: 5, alignItems: "center", marginBottom: 12},
  addButton: { backgroundColor: "dodgerblue", paddingVertical: 15, width: "75%", borderRadius: 5, alignItems: "center", marginBottom: 12 },
  addButtonText: { color: "white", fontWeight: "bold", fontSize: 18 },
  product: { flexDirection: "row", justifyContent: "space-between", padding: 10, borderRadius: 5, marginBottom: 5, width: "95%", alignItems: "center" },
  productText: { fontSize: 16, color: "black" },
  productActions: { flexDirection: "row" },
  editButton: { backgroundColor: "orange", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 5, marginRight: 10 },
  deleteButton: { backgroundColor: "red", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 5 },
  buttonText: { color: "white", fontWeight: "bold" },
  refreshButton: { backgroundColor: "green",paddingVertical: 12,paddingHorizontal: 20,borderRadius: 5,marginBottom: 12,alignItems: "center",},  
  refreshButtonText: {color: "white",fontWeight: "bold",fontSize: 16,
},
});

const darkStyles = StyleSheet.create({
  ...lightStyles,
  container: { flex: 1, backgroundColor: "#121212", alignItems: "center", paddingTop: 50 },
  title: { color: "skyblue" },
  input: { color: "white", borderColor: "skyblue" },
  productText: { color: "white" },
});
