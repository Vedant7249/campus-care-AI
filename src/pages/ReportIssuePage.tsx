import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { MapPin, Upload, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { storageService } from '@/services/storage';
import { calculateIssuePriority, routeToDepartment } from '@/lib/ai-utils';
import { compressImage, validateImageFile } from '@/lib/image-utils';
import { detectUrgentIssue, type UrgentIssueDetection } from '@/lib/urgent-issue-detector';
import UrgentIssueAlert from '@/components/issue/UrgentIssueAlert';
import type { Issue, IssueCategory } from '@/types/types';

const issueSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  category: z.enum(['equipment', 'safety', 'infrastructure', 'cleanliness']),
  building: z.string().optional(),
  room: z.string().optional(),
});

type IssueFormValues = z.infer<typeof issueSchema>;

export default function ReportIssuePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [urgentIssue, setUrgentIssue] = useState<UrgentIssueDetection | null>(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const form = useForm<IssueFormValues>({
    resolver: zodResolver(issueSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'equipment',
      building: '',
      room: '',
    },
  });

  // Watch form values for urgent issue detection
  const watchedTitle = form.watch('title');
  const watchedDescription = form.watch('description');
  const watchedCategory = form.watch('category');

  // Detect urgent issues when form values change
  useEffect(() => {
    if (watchedTitle || watchedDescription) {
      const detection = detectUrgentIssue(
        watchedTitle || '',
        watchedDescription || '',
        watchedCategory
      );
      
      if (detection.isUrgent) {
        setUrgentIssue(detection);
      } else {
        setUrgentIssue(null);
      }
    }
  }, [watchedTitle, watchedDescription, watchedCategory]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    for (const file of files) {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        toast.error(validation.error);
        continue;
      }

      try {
        const compressed = await compressImage(file);
        setImages(prev => [...prev, compressed]);
        toast.success('Image uploaded and compressed successfully');
      } catch (error) {
        toast.error('Failed to process image');
      }
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        toast.success('Location captured successfully');
        setIsGettingLocation(false);
      },
      (error) => {
        toast.error('Failed to get location. Please try again.');
        setIsGettingLocation(false);
      }
    );
  };

  const onSubmit = async (data: IssueFormValues) => {
    if (!location) {
      toast.error('Please capture your location before submitting');
      return;
    }

    setIsLoading(true);
    try {
      const priority = calculateIssuePriority(data.category, data.title, data.description);
      const department = routeToDepartment(data.category);

      const newIssue: Issue = {
        id: `issue-${Date.now()}`,
        title: data.title,
        description: data.description,
        category: data.category,
        status: 'pending',
        priority,
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          building: data.building,
          room: data.room,
        },
        images,
        reportedBy: user!.id,
        assignedDepartment: department,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      storageService.addIssue(newIssue);
      toast.success('Issue reported successfully!');
      navigate('/issues');
    } catch (error) {
      toast.error('Failed to report issue. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Report an Issue</CardTitle>
            <CardDescription>
              Help us improve campus by reporting issues. Our AI will automatically prioritize and route your report.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {urgentIssue && urgentIssue.isUrgent && (
                  <UrgentIssueAlert
                    issueType={urgentIssue.issueType}
                    message={urgentIssue.message}
                    description={`${watchedTitle} - ${watchedDescription}`}
                  />
                )}

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Issue Title</FormLabel>
                      <FormControl>
                        <Input placeholder="Brief description of the issue" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select issue category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="equipment">Equipment Issues</SelectItem>
                          <SelectItem value="safety">Safety Concerns</SelectItem>
                          <SelectItem value="infrastructure">Infrastructure Problems</SelectItem>
                          <SelectItem value="cleanliness">Cleanliness Issues</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Provide detailed information about the issue..."
                          className="min-h-32"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="building"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Building (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Science Building" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="room"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Room (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Room 301" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <FormLabel>Location</FormLabel>
                    <FormDescription>
                      Capture your current location to help us identify the issue location
                    </FormDescription>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={getCurrentLocation}
                      disabled={isGettingLocation}
                      className="mt-2"
                    >
                      {isGettingLocation ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Getting location...
                        </>
                      ) : location ? (
                        <>
                          <MapPin className="w-4 h-4 mr-2" />
                          Location captured
                        </>
                      ) : (
                        <>
                          <MapPin className="w-4 h-4 mr-2" />
                          Capture Location
                        </>
                      )}
                    </Button>
                    {location && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Lat: {location.latitude.toFixed(6)}, Lng: {location.longitude.toFixed(6)}
                      </p>
                    )}
                  </div>

                  <div>
                    <FormLabel>Photos (Optional)</FormLabel>
                    <FormDescription>
                      Upload photos to help illustrate the issue. Images will be automatically compressed.
                    </FormDescription>
                    <div className="mt-2">
                      <label htmlFor="image-upload">
                        <div className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary transition-colors">
                          <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                          <p className="text-sm text-muted-foreground">
                            Click to upload images (JPEG, PNG, WEBP, GIF)
                          </p>
                        </div>
                      </label>
                      <input
                        id="image-upload"
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </div>

                    {images.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4">
                        {images.map((image, index) => (
                          <div key={index} className="relative group">
                            <img
                              src={image}
                              alt={`Upload ${index + 1}`}
                              className="w-full h-32 object-cover rounded-lg"
                            />
                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading || !location}>
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Issue Report'
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
