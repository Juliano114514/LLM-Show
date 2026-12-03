package fl.ik.physics.pff
{
   internal class PffObj
   {
      
      public static var kTypeWorld:uint = 1;
      
      public static var kTypeBody:uint = 2;
      
      public static var kTypeSpring:uint = 3;
      
      public static var kTypeAngularSpring:uint = 4;
      
      public static var kTypeJoint:uint = 5;
      
      public static var kTypeUndefined:uint = 4294967295;
      
      private var m_id:int = -1;
      
      private var m_userData:Object = null;
      
      public function PffObj()
      {
         super();
         this.m_id = -1;
      }
      
      public function getType() : uint
      {
         return kTypeUndefined;
      }
      
      public function setID(param1:int) : *
      {
         this.m_id = param1;
      }
      
      public function getID() : int
      {
         return this.m_id;
      }
      
      public function setUserData(param1:Object) : *
      {
         this.m_userData = param1;
      }
      
      public function getUserData() : *
      {
         return this.m_userData;
      }
   }
}

