package fl.ik
{
   import flash.events.Event;
   
   public class IKEvent extends Event
   {
      
      public static const TIME_LIMIT:String = "timeLimit";
      
      public static const DISTANCE_LIMIT:String = "distanceLimit";
      
      public static const ITERATION_LIMIT:String = "iterationLimit";
      
      public static const SINGLE_STEP:String = "singleStep";
      
      private var m_iterationCount:int = 0;
      
      private var m_distance:Number = 0;
      
      private var m_time:int = 0;
      
      private var m_joint:IKJoint = null;
      
      public function IKEvent(param1:String, param2:Boolean = false, param3:Boolean = false)
      {
         super(param1,param2,param3);
      }
      
      public function get iterationCount() : int
      {
         return this.m_iterationCount;
      }
      
      internal function setIterationCount(param1:int) : void
      {
         this.m_iterationCount = param1;
      }
      
      public function get distance() : Number
      {
         return this.m_distance;
      }
      
      internal function setDistance(param1:Number) : *
      {
         this.m_distance = param1;
      }
      
      public function get time() : int
      {
         return this.m_time;
      }
      
      internal function setTime(param1:int) : *
      {
         this.m_time = param1;
      }
      
      public function get joint() : IKJoint
      {
         return this.m_joint;
      }
      
      internal function setJoint(param1:IKJoint) : *
      {
         this.m_joint = param1;
      }
   }
}

