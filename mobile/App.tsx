import { useEffect, useState } from 'react'
import {
  ActivityIndicator, FlatList, Image, SafeAreaView, ScrollView, StyleSheet,
  Text, TextInput, TouchableOpacity, View,
} from 'react-native'
import { StatusBar } from 'expo-status-bar'
import * as Linking from 'expo-linking'
import * as WebBrowser from 'expo-web-browser'
import { makeRedirectUri } from 'expo-auth-session'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import { webApi } from './lib/api'

WebBrowser.maybeCompleteAuthSession()

type Product = { id: string; name: string; slug: string; price: number; brand?: string; images: string[] }
type CartItem = Product & { productId: string; quantity: number }
type Tab = 'shop' | 'cart' | 'checkout' | 'orders' | 'account' | 'info'
type Order = { order_number: number; status: string; total_amount: number }

const storageUrl = (path: string) =>
  `${process.env.EXPO_PUBLIC_SUPABASE_URL}/storage/v1/object/public/product-images/${path.replace(/^\/+/, '')}`
const primaryImage = (images: string[]) => images?.find((image) => !image.startsWith('/placeholder-'))

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [message, setMessage] = useState('')
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [tab, setTab] = useState<Tab>('shop')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [authVisible, setAuthVisible] = useState(false)
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false) })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    supabase.from('products').select('id,name,slug,price,brand,images').eq('is_active', true).order('name')
      .then(({ data, error }) => {
        if (error) setMessage(error.message)
        else setProducts((data ?? []) as Product[])
      })
    if (!session) return
    void loadCart()
    void loadOrders()
    const channel = supabase.channel(`cart:${session.user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cart_items', filter: `user_id=eq.${session.user.id}` }, () => void loadCart())
      .subscribe()
    return () => { void supabase.removeChannel(channel) }
  }, [session])

  async function loadCart() {
    try { setCart((await webApi('/api/cart')).items ?? []) }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Could not load cart.') }
  }

  async function loadOrders() {
    const { data, error } = await supabase.from('orders').select('order_number,status,total_amount').order('created_at', { ascending: false })
    if (error) setMessage(error.message)
    else setOrders(data ?? [])
  }

  async function authenticate() {
    setMessage('')
    const result = authMode === 'signin'
      ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
      : await supabase.auth.signUp({ email: email.trim(), password, options: { data: { full_name: fullName.trim() } } })
    if (result.error) setMessage(result.error.message)
    else if (authMode === 'signup' && !result.data.session) setMessage('Account created. Check your email to confirm it, then sign in.')
  }

  async function signInWithGoogle() {
    setMessage('')
    // In Expo Go this resolves to the current exp:// device URL. In a
    // standalone build it resolves to the configured native scheme.
    const redirectTo = makeRedirectUri({ path: 'auth/callback' })
    console.info(`Mobile OAuth redirect URI: ${redirectTo}`)
    const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, skipBrowserRedirect: true },
    })
    if (oauthError || !data.url) {
      setMessage(oauthError?.message ?? 'Could not start Google sign-in.')
      return
    }
    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo)
    if (result.type !== 'success') {
      if (result.type !== 'dismiss') setMessage('Google sign-in was not completed.')
      return
    }
    const { queryParams } = Linking.parse(result.url)
    const code = typeof queryParams?.code === 'string' ? queryParams.code : null
    if (!code) {
      setMessage(typeof queryParams?.error_description === 'string'
        ? queryParams.error_description
        : 'Google sign-in did not return an authorization code.')
      return
    }
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
    if (exchangeError) setMessage(exchangeError.message)
  }

  async function updateQuantity(productId: string, quantity: number) {
    try {
      if (quantity < 1) await webApi(`/api/cart/items?productId=${encodeURIComponent(productId)}`, { method: 'DELETE' })
      else await webApi('/api/cart/items', { method: 'PATCH', body: JSON.stringify({ productId, quantity }) })
      await loadCart()
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not update cart.') }
  }

  async function add(product: Product) {
    if (!session) {
      setMessage('Sign in to add products to your cart.')
      setAuthVisible(true)
      return
    }
    const existing = cart.find((item) => item.productId === product.id)
    await updateQuantity(product.id, (existing?.quantity ?? 0) + 1)
  }

  async function placeOrder() {
    setMessage('')
    try {
      const result = await webApi('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          fullName, email: session?.user.email ?? email, phone, address, city, postalCode: '', notes: '',
          items: cart.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        }),
      })
      await webApi('/api/cart', { method: 'DELETE' })
      setCart([])
      await loadOrders()
      setMessage(`Order #${result.orderNumber} placed successfully.`)
      setTab('orders')
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not place order.') }
  }

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#f97316" /></View>
  if (!session && authVisible) return (
    <SafeAreaView style={styles.authScreen}>
      <StatusBar style="light" />
      <View style={styles.brandMark}><Text style={styles.brandIcon}>⚙</Text></View>
      <Text style={styles.authTitle}>Salah Auto Parts</Text>
      <Text style={styles.authSubtitle}>{authMode === 'signin' ? 'Welcome back' : 'Create your account'}</Text>
      <TextInput style={styles.input} placeholder="Email address" placeholderTextColor="#94a3b8" autoCapitalize="none" keyboardType="email-address" onChangeText={setEmail} value={email} />
      <TextInput style={styles.input} placeholder="Password" placeholderTextColor="#94a3b8" secureTextEntry onChangeText={setPassword} value={password} />
      {authMode === 'signup' ? <TextInput style={styles.input} placeholder="Full name" placeholderTextColor="#94a3b8" onChangeText={setFullName} value={fullName} /> : null}
      {message ? <Text style={styles.error}>{message}</Text> : null}
      <TouchableOpacity style={styles.primaryButton} onPress={() => void authenticate()}>
        <Text style={styles.primaryButtonText}>{authMode === 'signin' ? 'Sign in' : 'Create account'}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.googleButton} onPress={() => void signInWithGoogle()}>
        <Text style={styles.googleText}>Continue with Google</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { setAuthMode(authMode === 'signin' ? 'signup' : 'signin'); setMessage('') }}>
        <Text style={styles.link}>{authMode === 'signin' ? 'New customer? Create an account' : 'Already have an account? Sign in'}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setAuthVisible(false)}>
        <Text style={styles.backLink}>Continue browsing as guest</Text>
      </TouchableOpacity>
    </SafeAreaView>
  )

  if (!session) return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.publicHeader}>
        <View><Text style={styles.title}>Salah Auto Parts</Text><Text style={styles.tagline}>Quality parts. Reliable service.</Text></View>
        <TouchableOpacity style={styles.headerSignIn} onPress={() => { setAuthMode('signin'); setAuthVisible(true) }}><Text style={styles.headerSignInText}>Sign in</Text></TouchableOpacity>
      </View>
      <FlatList data={products} keyExtractor={(item) => item.id} contentContainerStyle={styles.list}
        ListHeaderComponent={<View>
          <View style={styles.publicHero}><Text style={styles.heroEyebrow}>Salah Auto Parts</Text><Text style={styles.publicHeroTitle}>Quality car parts, delivered</Text><Text style={styles.publicHeroText}>Find the right part for your vehicle and order with confidence.</Text><TouchableOpacity style={styles.blueButton} onPress={() => setAuthVisible(true)}><Text style={styles.primaryButtonText}>Sign in to shop</Text></TouchableOpacity></View>
          <Text style={styles.sectionTitle}>Featured parts</Text>
        </View>}
        ListEmptyComponent={<Text style={styles.muted}>No products are available right now.</Text>}
        renderItem={({ item }) => {
          const image = primaryImage(item.images)
          return <View style={styles.card}>
            {image ? <Image source={{ uri: storageUrl(image) }} alt={item.name} style={styles.image} /> : <View style={styles.imagePlaceholder}><Text style={styles.placeholderText}>AUTO PART</Text></View>}
            <Text style={styles.name}>{item.name}</Text>{item.brand ? <Text style={styles.brand}>{item.brand}</Text> : null}<Text style={styles.price}>{Number(item.price).toFixed(2)} MAD</Text>
            <TouchableOpacity style={styles.outlineButton} onPress={() => { setAuthMode('signin'); setAuthVisible(true) }}><Text style={styles.outlineButtonText}>Sign in to add</Text></TouchableOpacity>
          </View>
        }} />
      <View style={styles.publicFooter}><Text style={styles.footerText}>Secure checkout · Reliable delivery · Helpful support</Text></View>
    </SafeAreaView>
  )

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <View><Text style={styles.title}>Salah Auto Parts</Text><Text style={styles.tagline}>Quality parts. Reliable service.</Text></View>
        <Text style={styles.headerIcon}>⚙</Text>
      </View>
      {message ? <Text style={styles.notice}>{message}</Text> : null}
      {tab === 'shop' ? (
        <FlatList data={products} keyExtractor={(item) => item.id} contentContainerStyle={styles.list}
          ListHeaderComponent={<View style={styles.hero}><Text style={styles.heroTitle}>Find the right part</Text><Text style={styles.heroText}>Browse our collection of quality auto parts.</Text></View>}
          renderItem={({ item }) => {
            const image = primaryImage(item.images)
            return <View style={styles.card}>
              {image ? <Image source={{ uri: storageUrl(image) }} alt={item.name} style={styles.image} /> : <View style={styles.imagePlaceholder}><Text style={styles.placeholderText}>AUTO PART</Text></View>}
              <Text style={styles.name}>{item.name}</Text>
              {item.brand ? <Text style={styles.brand}>{item.brand}</Text> : null}
              <Text style={styles.price}>{Number(item.price).toFixed(2)} MAD</Text>
              <TouchableOpacity style={styles.primaryButton} onPress={() => void add(item)}><Text style={styles.primaryButtonText}>Add to cart</Text></TouchableOpacity>
            </View>
          }} />
      ) : tab === 'cart' ? (
        <ScrollView contentContainerStyle={styles.list}><Text style={styles.sectionTitle}>Your cart</Text>
          {!cart.length ? <Text style={styles.muted}>Your cart is empty.</Text> : cart.map((item) => <View style={styles.cartRow} key={item.productId}>
            <View style={{ flex: 1 }}><Text style={styles.name}>{item.name}</Text><Text style={styles.price}>{(Number(item.price) * item.quantity).toFixed(2)} MAD</Text></View>
            <View style={styles.quantity}><TouchableOpacity onPress={() => void updateQuantity(item.productId, item.quantity - 1)}><Text style={styles.quantityButton}>−</Text></TouchableOpacity><Text>{item.quantity}</Text><TouchableOpacity onPress={() => void updateQuantity(item.productId, item.quantity + 1)}><Text style={styles.quantityButton}>+</Text></TouchableOpacity></View>
          </View>)}
          {!!cart.length && <TouchableOpacity style={styles.primaryButton} onPress={() => setTab('checkout')}><Text style={styles.primaryButtonText}>Continue to checkout</Text></TouchableOpacity>}
        </ScrollView>
      ) : tab === 'checkout' ? (
        <ScrollView contentContainerStyle={styles.list}><Text style={styles.sectionTitle}>Checkout</Text><Text style={styles.muted}>Delivery details</Text>
          <TextInput style={styles.input} placeholder="Full name" onChangeText={setFullName} value={fullName} /><TextInput style={styles.input} placeholder="Phone" keyboardType="phone-pad" onChangeText={setPhone} value={phone} /><TextInput style={styles.input} placeholder="Address" onChangeText={setAddress} value={address} /><TextInput style={styles.input} placeholder="City" onChangeText={setCity} value={city} />
          <TouchableOpacity style={[styles.primaryButton, (!cart.length || !fullName || !phone || !address || !city) && styles.disabled]} disabled={!cart.length || !fullName || !phone || !address || !city} onPress={() => void placeOrder()}><Text style={styles.primaryButtonText}>Place order</Text></TouchableOpacity>
        </ScrollView>
      ) : tab === 'orders' ? (
        <FlatList data={orders} keyExtractor={(item) => String(item.order_number)} contentContainerStyle={styles.list} ListHeaderComponent={<Text style={styles.sectionTitle}>Order history</Text>} ListEmptyComponent={<Text style={styles.muted}>No orders yet.</Text>} renderItem={({ item }) => <View style={styles.orderRow}><Text style={styles.name}>Order #{item.order_number}</Text><Text style={styles.muted}>{item.status} · {Number(item.total_amount).toFixed(2)} MAD</Text></View>} />
      ) : tab === 'account' ? (
        <View style={styles.list}><Text style={styles.sectionTitle}>My account</Text><Text style={styles.muted}>{session.user.email}</Text><TouchableOpacity style={styles.secondaryButton} onPress={() => void supabase.auth.signOut()}><Text style={styles.secondaryText}>Sign out</Text></TouchableOpacity></View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}><Text style={styles.sectionTitle}>About Salah Auto Parts</Text><Text style={styles.body}>We supply dependable auto parts for drivers and workshops. Our team helps you find the right part and delivers it with care.</Text><Text style={styles.sectionTitle}>Warranty and returns</Text><Text style={styles.body}>Contact our shop if your part is damaged or incorrect. Keep your order details and packaging available so we can assist quickly.</Text></ScrollView>
      )}
      <View style={styles.nav}>{([['shop', 'Shop'], ['cart', `Cart (${cartCount})`], ['orders', 'Orders'], ['account', 'Account'], ['info', 'Info']] as [Tab, string][]).map(([value, label]) => <TouchableOpacity key={value} style={[styles.navItem, tab === value && styles.navActive]} onPress={() => setTab(value)}><Text style={[styles.navText, tab === value && styles.navTextActive]}>{label}</Text></TouchableOpacity>)}</View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' }, authScreen: { flex: 1, padding: 24, justifyContent: 'center', backgroundColor: '#0f172a' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' }, header: { padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff' }, publicHeader: { padding: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  title: { fontSize: 21, fontWeight: '800', color: '#0f172a' }, tagline: { color: '#64748b', marginTop: 3 }, headerIcon: { fontSize: 27, color: '#2563eb' }, headerSignIn: { borderRadius: 8, backgroundColor: '#2563eb', paddingHorizontal: 15, paddingVertical: 10 }, headerSignInText: { color: '#fff', fontWeight: '700' },
  authTitle: { fontSize: 30, fontWeight: '800', color: '#fff', textAlign: 'center' }, authSubtitle: { color: '#cbd5e1', textAlign: 'center', marginBottom: 28, marginTop: 8 },
  brandMark: { alignSelf: 'center', backgroundColor: '#2563eb', borderRadius: 32, width: 64, height: 64, alignItems: 'center', justifyContent: 'center', marginBottom: 18 }, brandIcon: { fontSize: 32, color: '#fff' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 10, padding: 14, marginBottom: 12, color: '#0f172a' },
  primaryButton: { backgroundColor: '#2563eb', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 10 }, primaryButtonText: { color: '#fff', fontWeight: '800' }, googleButton: { backgroundColor: '#fff', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 10 }, googleText: { color: '#0f172a', fontWeight: '800' },
  link: { color: '#60a5fa', textAlign: 'center', marginTop: 20, fontWeight: '600' }, backLink: { color: '#94a3b8', textAlign: 'center', marginTop: 20 }, error: { color: '#fca5a5', marginBottom: 12 }, notice: { color: '#1d4ed8', backgroundColor: '#dbeafe', padding: 10, marginHorizontal: 16, borderRadius: 8 },
  hero: { backgroundColor: '#0f172a', borderRadius: 14, padding: 22, marginBottom: 16 }, heroTitle: { color: '#fff', fontSize: 24, fontWeight: '800' }, heroText: { color: '#cbd5e1', marginTop: 6 }, publicHero: { backgroundColor: '#2563eb', borderRadius: 16, padding: 24, marginBottom: 24 }, heroEyebrow: { color: '#bfdbfe', fontWeight: '700', marginBottom: 8 }, publicHeroTitle: { color: '#fff', fontSize: 28, lineHeight: 34, fontWeight: '800' }, publicHeroText: { color: '#dbeafe', fontSize: 15, lineHeight: 23, marginTop: 8 }, blueButton: { alignSelf: 'flex-start', backgroundColor: '#fff', borderRadius: 9, paddingHorizontal: 18, paddingVertical: 12, marginTop: 18 }, outlineButton: { borderWidth: 1, borderColor: '#2563eb', borderRadius: 9, padding: 12, alignItems: 'center', marginTop: 10 }, outlineButtonText: { color: '#2563eb', fontWeight: '700' },
  list: { padding: 16, paddingBottom: 30 }, card: { backgroundColor: '#fff', borderRadius: 14, padding: 12, marginBottom: 14, shadowColor: '#0f172a', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  image: { width: '100%', height: 175, resizeMode: 'cover', borderRadius: 10, marginBottom: 10 }, imagePlaceholder: { height: 175, borderRadius: 10, backgroundColor: '#e2e8f0', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }, placeholderText: { color: '#64748b', fontWeight: '700' },
  name: { fontWeight: '700', fontSize: 16, color: '#0f172a', marginBottom: 4 }, brand: { color: '#64748b', marginBottom: 4 }, price: { color: '#2563eb', fontWeight: '700' }, sectionTitle: { fontSize: 24, fontWeight: '800', color: '#0f172a', marginBottom: 14 }, muted: { color: '#64748b', marginBottom: 14 }, body: { color: '#334155', fontSize: 16, lineHeight: 25, marginBottom: 26 },
  cartRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 10 }, quantity: { flexDirection: 'row', alignItems: 'center', gap: 14 }, quantityButton: { fontSize: 24, color: '#2563eb', fontWeight: '700' }, orderRow: { backgroundColor: '#fff', borderRadius: 10, padding: 15, marginBottom: 10 }, secondaryButton: { borderWidth: 1, borderColor: '#2563eb', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 24 }, secondaryText: { color: '#2563eb', fontWeight: '700' }, disabled: { opacity: 0.45 },
  nav: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#e2e8f0', paddingVertical: 8 }, navItem: { flex: 1, alignItems: 'center', paddingVertical: 8 }, navActive: { borderTopWidth: 2, borderTopColor: '#2563eb' }, navText: { color: '#64748b', fontSize: 12 }, navTextActive: { color: '#2563eb', fontWeight: '800' }, publicFooter: { padding: 14, alignItems: 'center', backgroundColor: '#fff' }, footerText: { fontSize: 12, color: '#64748b' },
})
